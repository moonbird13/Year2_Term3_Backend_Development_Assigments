const { Op, fn, col } = require('sequelize');
const { Student, Course, Major, Score } = require('../models');

function formatStudentName(student) {
  return `${student.firstName} ${student.lastName}`.trim();
}

async function highPerformingStudents(req, res) {
  try {
    const scores = await Score.findAll({
      where: {
        academicYear: '2025-2026',
        score: { [Op.gte]: 85 },
      },
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'firstName', 'lastName'],
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name', 'isActive'],
          where: { isActive: true },
        },
      ],
      attributes: ['id', 'score', 'academicYear'],
      order: [['score', 'DESC']],
    });

    const result = scores.map((score) => ({
      studentId: score.student?.id,
      fullName: formatStudentName(score.student),
      course: score.course?.name,
      score: score.score,
      academicYear: score.academicYear,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function multipleScoreConditions(req, res) {
  try {
    const scores = await Score.findAll({
      where: {
        score: { [Op.between]: [60, 90] },
        academicYear: '2025-2026',
      },
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'firstName', 'lastName'],
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name'],
        },
      ],
      order: [['score', 'ASC']],
    });

    res.json(scores.map((score) => ({
      studentId: score.student?.id,
      fullName: formatStudentName(score.student),
      course: score.course?.name,
      score: score.score,
      academicYear: score.academicYear,
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function searchScores(req, res) {
  try {
    const keyword = req.query.keyword || '';
    const minScore = req.query.minScore ? Number(req.query.minScore) : 0;

    const where = { score: { [Op.gte]: minScore } };

    if (keyword) {
      where[Op.or] = [
        { '$student.firstName$': { [Op.iLike]: `%${keyword}%` } },
        { '$student.lastName$': { [Op.iLike]: `%${keyword}%` } },
      ];
    }

    const scores = await Score.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'firstName', 'lastName'],
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name'],
        },
      ],
      order: [['score', 'DESC']],
    });

    res.json(scores.map((score) => ({
      studentId: score.student?.id,
      fullName: formatStudentName(score.student),
      course: score.course?.name,
      score: score.score,
      academicYear: score.academicYear,
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function fullAcademicReport(req, res) {
  try {
    const scores = await Score.findAll({
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'firstName', 'lastName'],
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name', 'credit'],
          include: [{ model: Major, as: 'major', attributes: ['id', 'name'] }],
        },
      ],
      attributes: ['id', 'score', 'academicYear'],
      order: [['academicYear', 'ASC']],
    });

    const result = scores.map((score) => ({
      student: formatStudentName(score.student),
      score: score.score,
      academicYear: score.academicYear,
      course: score.course?.name,
      credit: score.course?.credit,
      major: score.course?.major?.name,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function averageScorePerStudent(req, res) {
  try {
    const scores = await Score.findAll({
      include: [{ model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName'] }],
      attributes: [
        ['studentId', 'studentId'],
        [fn('AVG', col('score')), 'averageScore'],
      ],
      group: ['studentId', 'student.id'],
      raw: true,
      nest: true,
    });

    const result = scores.map((item) => ({
      studentId: item.studentId,
      fullName: formatStudentName(item.student),
      averageScore: Number(Number(item.averageScore).toFixed(2)),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function studentPerformance(req, res) {
  try {
    const scores = await Score.findAll({
      include: [{ model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName'] }],
      attributes: ['studentId', 'score'],
      raw: true,
      nest: true,
    });

    const grouped = scores.reduce((acc, item) => {
      const studentId = item.studentId;
      if (!acc[studentId]) {
        acc[studentId] = {
          studentId,
          fullName: formatStudentName(item.student),
          totalScore: 0,
          count: 0,
          highestScore: item.score,
          passedCourses: 0,
        };
      }

      acc[studentId].totalScore += item.score;
      acc[studentId].count += 1;
      acc[studentId].highestScore = Math.max(acc[studentId].highestScore, item.score);
      if (item.score >= 60) {
        acc[studentId].passedCourses += 1;
      }
      return acc;
    }, {});

    const result = Object.values(grouped).map((item) => ({
      studentId: item.studentId,
      fullName: item.fullName,
      averageScore: Number((item.totalScore / item.count).toFixed(2)),
      highestScore: item.highestScore,
      totalCourses: item.count,
      passedCourses: item.passedCourses,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function coursePerformance(req, res) {
  try {
    const courses = await Course.findAll({
      attributes: ['id', 'name', 'credit', 'isActive'],
      include: [{ model: Score, as: 'scores', attributes: ['score'] }],
    });

    const result = courses.map((course) => {
      const scores = course.scores || [];
      const averageScore = scores.length ? Number((scores.reduce((sum, item) => sum + item.score, 0) / scores.length).toFixed(2)) : 0;
      const passCount = scores.filter((item) => item.score >= 60).length;
      return {
        courseId: course.id,
        course: course.name,
        credit: course.credit,
        isActive: course.isActive,
        averageScore,
        passRate: scores.length ? Number(((passCount / scores.length) * 100).toFixed(2)) : 0,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function majorPerformance(req, res) {
  try {
    const majors = await Major.findAll({
      attributes: ['id', 'name'],
      include: [{ model: Course, as: 'courses', attributes: ['id', 'name', 'credit'], include: [{ model: Score, as: 'scores', attributes: ['score'] }] }],
    });

    const result = majors.map((major) => {
      const scores = (major.courses || []).flatMap((course) => course.scores || []);
      const averageScore = scores.length ? Number((scores.reduce((sum, item) => sum + item.score, 0) / scores.length).toFixed(2)) : 0;
      const passCount = scores.filter((item) => item.score >= 60).length;
      return {
        majorId: major.id,
        major: major.name,
        averageScore,
        passRate: scores.length ? Number(((passCount / scores.length) * 100).toFixed(2)) : 0,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function topStudents(req, res) {
  try {
    const scores = await Score.findAll({
      include: [{ model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName'] }],
      attributes: ['studentId', 'score'],
      raw: true,
      nest: true,
    });

    const grouped = scores.reduce((acc, item) => {
      const studentId = item.studentId;
      if (!acc[studentId]) {
        acc[studentId] = { studentId, fullName: formatStudentName(item.student), totalScore: 0, count: 0 };
      }

      acc[studentId].totalScore += item.score;
      acc[studentId].count += 1;
      return acc;
    }, {});

    const result = Object.values(grouped)
      .map((item) => ({
        studentId: item.studentId,
        fullName: item.fullName,
        averageScore: Number((item.totalScore / item.count).toFixed(2)),
      }))
      .sort((a, b) => b.averageScore - a.averageScore)
      .slice(0, 5);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function atRiskStudents(req, res) {
  try {
    const scores = await Score.findAll({
      include: [{ model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName'] }],
      attributes: ['studentId', 'score'],
      raw: true,
      nest: true,
    });

    const grouped = scores.reduce((acc, item) => {
      const studentId = item.studentId;
      if (!acc[studentId]) {
        acc[studentId] = { studentId, fullName: formatStudentName(item.student), totalScore: 0, count: 0, failedCourses: 0 };
      }

      acc[studentId].totalScore += item.score;
      acc[studentId].count += 1;
      if (item.score < 60) {
        acc[studentId].failedCourses += 1;
      }
      return acc;
    }, {});

    const result = Object.values(grouped)
      .filter((item) => item.failedCourses > 0 || Number((item.totalScore / item.count).toFixed(2)) < 60)
      .map((item) => ({
        studentId: item.studentId,
        fullName: item.fullName,
        averageScore: Number((item.totalScore / item.count).toFixed(2)),
        failedCourses: item.failedCourses,
      }))
      .sort((a, b) => a.averageScore - b.averageScore);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function passRate(req, res) {
  try {
    const scores = await Score.findAll({ attributes: ['score', 'academicYear'] });
    const total = scores.length;
    const passed = scores.filter((item) => item.score >= 60).length;

    res.json({
      totalScores: total,
      passedScores: passed,
      passRate: total ? Number(((passed / total) * 100).toFixed(2)) : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

module.exports = {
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
};
