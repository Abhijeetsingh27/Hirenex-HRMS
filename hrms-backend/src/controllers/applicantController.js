const User = require('../models/User');
const Candidate = require('../models/Candidate');

const getMyApplications = async (req, res) => {
  try {
    const applications = await Candidate.find({
      $or: [{ applicantUserId: req.user._id }, { email: req.user.email.toLowerCase() }],
    })
      .populate('jobId', 'title department slug')
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** HR: all registered careers-portal applicants with their applications */
const listRegisteredForHr = async (req, res) => {
  try {
    const users = await User.find({ role: 'applicant', isActive: true })
      .select('-password -refreshToken')
      .sort({ createdAt: -1 });

    const data = await Promise.all(users.map(async (u) => {
      const applications = await Candidate.find({
        $or: [{ applicantUserId: u._id }, { email: u.email.toLowerCase() }],
      })
        .populate('jobId', 'title department stage aiScore screeningRank resultsReleased appliedAt')
        .sort({ appliedAt: -1 });

      return {
        _id: u._id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone,
        registeredAt: u.createdAt,
        lastLogin: u.lastLogin,
        applicationCount: applications.length,
        applications,
      };
    }));

    res.json({
      success: true,
      data,
      meta: { total: data.length, withApplications: data.filter(d => d.applicationCount > 0).length },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getMyApplications, listRegisteredForHr };
