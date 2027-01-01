const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    members: {
      type: [String],
      required: true,
      validate: {
        validator: function (value) {
          return value.length >= 2 && value.length <= 6;
        },
        message: "Group must have 2 to 6 members"
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Group", groupSchema);