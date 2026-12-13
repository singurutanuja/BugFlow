
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Create developer
const createDeveloper = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters."
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const developer = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "developer"
    });

    res.status(201).json({
      success: true,
      message: "Developer created successfully.",
      developer: {
        id: developer._id,
        name: developer.name,
        email: developer.email,
        role: developer.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all developers
const getDevelopers = async (req, res) => {
  try {
    const developers = await User.find({
      role: "developer"
    }).select("-password");

    res.status(200).json({
      success: true,
      count: developers.length,
      developers
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get developer by ID
const getDeveloperById = async (req, res) => {
  try {
    const developer = await User.findOne({
      _id: req.params.id,
      role: "developer"
    }).select("-password");

    if (!developer) {
      return res.status(404).json({
        success: false,
        message: "Developer not found."
      });
    }

    res.status(200).json({
      success: true,
      developer
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update developer
const updateDeveloper = async (req, res) => {
  try {
    const { name, email } = req.body;

    const developer = await User.findOne({
      _id: req.params.id,
      role: "developer"
    });

    if (!developer) {
      return res.status(404).json({
        success: false,
        message: "Developer not found."
      });
    }

    if (email && email.toLowerCase() !== developer.email) {
      const emailExists = await User.findOne({
        email: email.toLowerCase()
      });

      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered."
        });
      }

      developer.email = email.toLowerCase();
    }

    if (name !== undefined) developer.name = name;

    await developer.save();

    res.status(200).json({
      success: true,
      message: "Developer updated successfully.",
      developer: {
        id: developer._id,
        name: developer.name,
        email: developer.email,
        role: developer.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Activate / deactivate developer
const toggleDeveloperStatus = async (req, res) => {
  try {
    const developer = await User.findOne({
      _id: req.params.id,
      role: "developer"
    });

    if (!developer) {
      return res.status(404).json({
        success: false,
        message: "Developer not found."
      });
    }

    developer.isActive = !developer.isActive;
    await developer.save();

    res.status(200).json({
      success: true,
      message: developer.isActive
        ? "Developer activated."
        : "Developer deactivated.",
      isActive: developer.isActive
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete developer
const deleteDeveloper = async (req, res) => {
  try {
    const developer = await User.findOneAndDelete({
      _id: req.params.id,
      role: "developer"
    });

    if (!developer) {
      return res.status(404).json({
        success: false,
        message: "Developer not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Developer deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createDeveloper,
  getDevelopers,
  getDeveloperById,
  updateDeveloper,
  toggleDeveloperStatus,
  deleteDeveloper
};
