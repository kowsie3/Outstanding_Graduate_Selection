// Mock in-memory database for development when MongoDB is not available
const mockDB = {
  students: [],
  certificates: [],
  nextStudentId: 1,
  nextCertId: 1
};

export const initMockDB = () => {
  console.log('✅ Mock In-Memory Database Initialized');
  return mockDB;
};

export default mockDB;
