import path from "path";
import Certificate from "../models/Certificate.js";
import mongoose from "mongoose";

// Upload certificates
export const uploadCertificates = async (req, res) => {
  try {
    console.log("Files received:", req.files);
    console.log("Body:", req.body);

    const { studentId, studentName, department,category, section, eventType, maxMarks } =
      req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const savedFiles = req.files.map((file) => {
      const fileUrl = `/uploaded_files/${file.filename}`;
      return {
        studentId,
        studentName,
        department, 
        category,
        status: "pending",
        section,
        eventType,
        fileName: file.filename,
        fileType: file.mimetype,
        fileSize: file.size,
        fileUrl: `http://localhost:5000/uploaded_files/${file.filename}`,
        maxMarks: Number(maxMarks),
        adminMarks: 0,
        adminNotes: ""
      };
    });

    await Certificate.insertMany(savedFiles);

    res
      .status(200)
      .json({ message: "Files uploaded successfully", files: savedFiles });
  } catch (error) {
    console.error("Upload error:", error);
    res
      .status(500)
      .json({ message: "Error uploading files", error: error.message });
  }
};

// GET /api/certificates
export const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({});
    res.status(200).json(certificates);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/files/:studentId
export const getCertificatesById = async (req, res) => {
  try {
    const { studentId } = req.params;

    const certificates = await Certificate.find({ studentId: String(studentId) });

    res.status(200).json(certificates);
  } catch (error) {
    console.error("Error fetching certificates:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update certificate by _id
export const updateCertificate = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid certificate ID" });
    }

    const updatedCertificate = await Certificate.findByIdAndUpdate(
       id,
      updateData,
      { new: true }
    );

    if (!updatedCertificate) {
      return res.status(404).json({ message: "Certificate not found" });
    }

    res.json(updatedCertificate);
  } catch (error) {
    console.error("Error updating certificate:", error);
    res.status(500).json({ message: "Server error", error: error.message});
  }
}; 

export const getStudentRankings = async (req, res) => {
  try {
    const sort = req.query.sort || 'marks_desc';

    // Build aggregation pipeline
    const deptRaw = req.query.department ? String(req.query.department).trim() : null;
    const batchRaw = req.query.batch ? String(req.query.batch).trim() : null;
    const batchRange = req.query.batchRange ? String(req.query.batchRange).trim() : null;
    // Escape user input before using in regex to avoid regex injection or accidental special chars
    const escapeForRegex = (s) => (s ? String(s).replace(/[.*+?^${}()|[\\]\\]/g, '\\$&') : s);
    const dept = deptRaw ? escapeForRegex(deptRaw) : null;
    const batch = batchRaw ? escapeForRegex(batchRaw) : null;
    const pipeline = [];
    console.log('[RANKINGS] params:', { sort, deptRaw, batchRaw, batchRange });

    // Always lookup student doc to allow matching on student fields (department, batch)
    pipeline.push({
      $lookup: {
        from: 'students',
        localField: 'studentId',
        foreignField: 'registerNo',
        as: 'studentDoc'
      }
    });
    // unwind studentDoc to ease matching (keep null if no student)
    pipeline.push({
      $addFields: { studentDoc: { $arrayElemAt: ['$studentDoc', 0] } }
    });

    // Department filter: match either certificate.department or linked student's department
    if (dept) {
      pipeline.push({
        $match: {
          $expr: {
            $or: [
              { $regexMatch: { input: { $toString: '$department' }, regex: dept, options: 'i' } },
              { $regexMatch: { input: { $toString: '$studentDoc.department' }, regex: dept, options: 'i' } }
            ]
          }
        }
      });
    }

    // Batch range filter: if batchRange provided in format 'YYYY-YYYY', match numeric range on studentDoc.batch
    if (batchRange && batchRange.includes('-')) {
      const parts = batchRange.split('-').map(p => p.trim());
      const start = Number(parts[0]);
      const end = Number(parts[1] || parts[0]);
      if (!isNaN(start) && !isNaN(end)) {
        pipeline.push({
          $match: {
            $expr: {
              $and: [
                { $gte: [{ $convert: { input: { $ifNull: ['$studentDoc.batch', '0'] }, to: 'int', onError: 0, onNull: 0 } }, start] },
                { $lte: [{ $convert: { input: { $ifNull: ['$studentDoc.batch', '0'] }, to: 'int', onError: 0, onNull: 0 } }, end] }
              ]
            }
          }
        });
      }
    } else if (batch) {
      // Batch filter: match linked student's batch (case-insensitive) using regexMatch on stringified batch
      pipeline.push({
        $match: {
          $expr: {
            $regexMatch: { input: { $toString: '$studentDoc.batch' }, regex: batch, options: 'i' }
          }
        }
      });
    }

    // Group by studentId to compute totals
    pipeline.push({
      $group: {
        _id: '$studentId',
        totalMarks: { $sum: { $ifNull: ['$adminMarks', 0] } },
        certificatesCount: { $sum: 1 },
        studentName: { $first: '$studentName' },
        departmentFirst: { $first: '$department' },
        studentDoc: { $first: '$studentDoc' }
      }
    });

    pipeline.push({
      $project: {
        studentId: '$_id',
        totalMarks: 1,
        certificatesCount: 1,
        studentName: 1,
        departmentFirst: 1,
        studentDoc: 1,
        _id: 0
      }
    });

    const agg = await Certificate.aggregate(pipeline);

    // Lookup student details from Student collection
    // Lazy import to avoid circular deps
    const Student = (await import('../models/Student.js')).default;

    const results = await Promise.all(agg.map(async (row) => {
      // prefer the studentDoc coming from aggregation if present
      const doc = row.studentDoc || null;
      let studentInfo = null;
      if (doc) {
        studentInfo = {
          _id: doc._id,
          registerNo: doc.registerNo,
          fullName: doc.fullName,
          department: doc.department,
          email: doc.email,
          phoneNo: doc.phoneNo,
          batch: doc.batch
        };
      } else {
        // fallback to querying the Student collection
        const student = await Student.findOne({ registerNo: String(row.studentId).trim() });
        if (student) {
          studentInfo = {
            _id: student._id,
            registerNo: student.registerNo,
            fullName: student.fullName,
            department: student.department,
            email: student.email,
            phoneNo: student.phoneNo,
            batch: student.batch
          };
        }
      }

      return {
        student: studentInfo,
        // include fallback name/department from certificate records
        studentName: row.studentName || (studentInfo && studentInfo.fullName) || null,
        department: (studentInfo && studentInfo.department) || row.departmentFirst || null,
        studentId: row.studentId,
        totalMarks: row.totalMarks,
        certificatesCount: row.certificatesCount
      };
    }));

    // Sorting
    results.sort((a, b) => {
      if (sort === 'marks_asc') return a.totalMarks - b.totalMarks;
      if (sort === 'name_asc') return ((a.student?.fullName||'') > (b.student?.fullName||'')) ? 1 : -1;
      if (sort === 'name_desc') return ((a.student?.fullName||'') < (b.student?.fullName||'')) ? 1 : -1;
      // default marks_desc
      if (b.totalMarks !== a.totalMarks) return b.totalMarks - a.totalMarks;
      const an = (a.student?.fullName || '').toLowerCase();
      const bn = (b.student?.fullName || '').toLowerCase();
      return an < bn ? -1 : an > bn ? 1 : 0;
    });

    res.json(results);
  } catch (error) {
    console.error('Error fetching rankings:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
