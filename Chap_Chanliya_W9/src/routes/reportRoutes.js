const express = require('express');
const {
  highPerformingStudents,
  multipleScoreConditions,
  searchScores,
  fullAcademicReport,
  averageScorePerStudent,
  studentPerformance,
  coursePerformance,
  majorPerformance,
  topStudents,
  atRiskStudents,
  passRate,
} = require('../controllers/reportController');

const router = express.Router();

router.get('/high-performing-students', highPerformingStudents);
router.get('/multiple-score-conditions', multipleScoreConditions);
router.get('/scores', searchScores);
router.get('/full-academic-report', fullAcademicReport);
router.get('/average-score', averageScorePerStudent);
router.get('/student-performance', studentPerformance);
router.get('/course-performance', coursePerformance);
router.get('/major-performance', majorPerformance);
router.get('/top-students', topStudents);
router.get('/at-risk-students', atRiskStudents);
router.get('/pass-rate', passRate);

module.exports = router;
