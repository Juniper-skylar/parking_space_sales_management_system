const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
    {
        plateNumber: {
            type: String,
            required: true,
            unique: true,
        },

        driverName: {
            type: String,
            required: true,
        },

        // 🌍 COUNTRY CODE
        countryCode: {
            type: String,
            required: true,
            enum: ["+250", "+254", "+255", "+256", "+1", "+44"], 
            default: "+250"
        },

        // 📱 PHONE NUMBER (LOCAL PART ONLY)
        phoneNumber: {
            type: String,
            required: true,

            validate: {
                validator: function (v) {
                    return /^[0-9]{9,10}$/.test(v);
                },
                message: "Phone number must be 9–10 digits"
            }
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Car', carSchema);