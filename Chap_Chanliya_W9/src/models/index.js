const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './chap-chanliya-w9.sqlite',
  logging: false,
});

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

const Major = sequelize.define('Major', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
});

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  credit: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
});

const Score = sequelize.define('Score', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  score: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  academicYear: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

Student.hasMany(Score, { foreignKey: 'studentId', as: 'scores' });
Score.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Course.hasMany(Score, { foreignKey: 'courseId', as: 'scores' });
Score.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Major.hasMany(Course, { foreignKey: 'majorId', as: 'courses' });
Course.belongsTo(Major, { foreignKey: 'majorId', as: 'major' });

async function connectDb() {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
  await seedData();
}

async function seedData() {
  const majors = await Major.bulkCreate([
    { name: 'Computer Science' },
    { name: 'Business' },
    { name: 'Mathematics' },
  ], { validate: true });

  const courses = await Course.bulkCreate([
    { name: 'Web Development', credit: 3, isActive: true, majorId: majors[0].id },
    { name: 'Database Systems', credit: 3, isActive: true, majorId: majors[0].id },
    { name: 'Marketing', credit: 2, isActive: true, majorId: majors[1].id },
    { name: 'Accounting', credit: 2, isActive: false, majorId: majors[1].id },
    { name: 'Calculus', credit: 3, isActive: true, majorId: majors[2].id },
  ], { validate: true });

  const students = await Student.bulkCreate([
    { firstName: 'Dara', lastName: 'Sok' },
    { firstName: 'Srey', lastName: 'Mao' },
    { firstName: 'Vuthy', lastName: 'Kim' },
    { firstName: 'Maya', lastName: 'Chan' },
    { firstName: 'Nara', lastName: 'Lim' },
  ], { validate: true });

  await Score.bulkCreate([
    { studentId: students[0].id, courseId: courses[0].id, score: 88, academicYear: '2025-2026' },
    { studentId: students[0].id, courseId: courses[1].id, score: 92, academicYear: '2025-2026' },
    { studentId: students[1].id, courseId: courses[0].id, score: 74, academicYear: '2025-2026' },
    { studentId: students[1].id, courseId: courses[2].id, score: 68, academicYear: '2025-2026' },
    { studentId: students[2].id, courseId: courses[1].id, score: 96, academicYear: '2025-2026' },
    { studentId: students[2].id, courseId: courses[4].id, score: 65, academicYear: '2025-2026' },
    { studentId: students[3].id, courseId: courses[2].id, score: 58, academicYear: '2025-2026' },
    { studentId: students[3].id, courseId: courses[4].id, score: 54, academicYear: '2025-2026' },
    { studentId: students[4].id, courseId: courses[0].id, score: 81, academicYear: '2025-2026' },
    { studentId: students[4].id, courseId: courses[3].id, score: 77, academicYear: '2024-2025' },
    { studentId: students[0].id, courseId: courses[4].id, score: 90, academicYear: '2024-2025' },
    { studentId: students[1].id, courseId: courses[1].id, score: 63, academicYear: '2024-2025' },
  ], { validate: true });
}

module.exports = {
  sequelize,
  Student,
  Major,
  Course,
  Score,
  connectDb,
};
