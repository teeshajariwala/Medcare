// import library thaty we instal using npm
const express = require("express");
const path = require("path");
const app = express();
const session = require("express-session"); // Add express-session
const mongoose = require("mongoose");// also add this
const hbs = require("hbs");
const multer = require("multer");
require("./db/conn");
const Register = require("./models/register1");
const { register } = require("module");
const port = process.env.PORT || 3000;
const doc = require("./models/docs");
const Appointment = require('./models/appointment');
const router = express.Router();
const Feedback = require('./models/feedback');
const bodyParser = require('body-parser');
// const handlebars = require('handlebars');
const moment = require('moment');



//for profile img 
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5 MB limit for the uploaded file
  },
});


const static_path = path.join(__dirname, "../public");
const template_path = path.join(__dirname, "../templates/views");
const partials_path = path.join(__dirname, "../templates/partials");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(express.static(static_path));
app.set("view engine", "hbs");
app.set("views", template_path);
hbs.registerPartials(partials_path);


// Middleware for session also added
app.use(
  session({
    secret: "your-secret-key", // Change this to a strong, unique secret
    resave: true,
    saveUninitialized: true,
  })
);

// Middleware for user authentication also added
app.use((req, res, next) => {
  res.locals.user = req.session.user;
  next();
});


// Register a Handlebars helper to capitalize the first letter
hbs.registerHelper('capitalize', function (str) {
  if (!str || typeof str !== 'string') {
    return ''; // Return an empty string if str is null/undefined
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
});



// Register a Handlebars helper to format the date
hbs.registerHelper('formatDate', function (dateString) {
  const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
  const formattedDate = new Date(dateString).toLocaleDateString(undefined, options);
  return formattedDate;
});

//sort the date in ascending order
hbs.registerHelper('sortByDate', function (array) {
  return array.sort((a, b) => new Date(a.preferredDate) - new Date(b.preferredDate));
});
//for warning sign on doc side
hbs.registerHelper('isFutureTime', function (timeString) {
  try {
    const currentTime = moment();
    const appointmentTime = moment(timeString, 'hh:mm a', true); // Adjusted format

    // console.log('Current Time:', currentTime.format('YYYY-MM-DD HH:mm'));
    // console.log('Time String:', timeString);
    // console.log('Appointment Time:', appointmentTime.isValid() ? appointmentTime.format('YYYY-MM-DD HH:mm') : 'Invalid date');
    // console.log('Is Future Time:', currentTime.isBefore(appointmentTime));

    return currentTime.isBefore(appointmentTime);
  } catch (error) {
    console.error('Error parsing time:', error);
    return false;
  }
});
//router 
app.get('/', async (req, res) => {
  try {
    // Fetch all doctors from the database
    const doctors = await doc.find();

    // Render the index template with the list of doctors
    res.render('index', { doctors });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).send('Internal Server Error');
  }
});



app.get('/register1', (req, res) => {
  res.render("register1")
});
app.get('/login1', (req, res) => {
  res.render("login1")
});

app.get('/search', (req, res) => {
  res.render("search")
});
//doctor register form
app.get('/docregi', (req, res) => {
  res.render("docregi")
});

app.get('/service', (req, res) => {
  res.render("service")
});

app.get('/about', (req, res) => {
  res.render("about")
});

app.get('/customer-review', (req, res) => {
  res.render("customer-review")
});

app.get("/pass", (req, res) => {
  res.render("password");
});
app.get("/doc-pass", (req, res) => {
  res.render("doc-pass");
});

// Define a route to handle requests to /admin-feedbacks
app.get('/admin-feedbacks', (req, res)=> {
  res.render('admin-feedbacks'); 
});

app.get("/loc", (req, res) => {
  res.render("loc");
});


app.get("/profile", async (req, res) => {
  try {
      const user = req.session.user;

      if (user) {
          // Fetch appointments for the logged-in user
          let userAppointments = await Appointment.find({ userId: user._id }).populate('doctorId');

          // Sort appointments by preferredDate and preferredTime in ascending order
          userAppointments.sort((a, b) => {
              const dateComparison = new Date(a.preferredDate) - new Date(b.preferredDate);
              if (dateComparison !== 0) {
                  return dateComparison;
              }
              return a.preferredTime.localeCompare(b.preferredTime);
          });

          let defaultProfileImage;

          if (user.profilePicture) {
              // If the user has a profile picture, use it
              defaultProfileImage = user.profilePicture;
          } else {
              // Default to a generic image if there's no profile picture
              defaultProfileImage = "https://th.bing.com/th/id/OIP.Q00nSLTKEcoO5wUt7_dUmAAAAA?rs=1&pid=ImgDetMain";
          }

          res.render("profile", { user, defaultProfileImage, userAppointments });
      } else {
          // Redirect to login page if the user is not logged in
          res.redirect("/login1");
      }
  } catch (error) {
      console.error(error);
      res.status(500).send("Internal Server Error");
  }
});



// app.get("/profile", async (req, res) => {
//   try {
//     const user = req.session.user;

//     if (user) {
//       // Fetch appointments for the logged-in user
//       const userAppointments = await Appointment.find({ userId: user._id }).populate('doctorId');

//       let defaultProfileImage;

//       if (user.profilePicture) {
//         // If the user has a profile picture, use it
//         defaultProfileImage = user.profilePicture;
//       } else {
//         // Default to a generic image if there's no profile picture
//         defaultProfileImage = "https://th.bing.com/th/id/OIP.Q00nSLTKEcoO5wUt7_dUmAAAAA?rs=1&pid=ImgDetMain";
//       }

//       res.render("profile", { user, defaultProfileImage, userAppointments });
//     } else {
//       // Redirect to login page if the user is not logged in
//       res.redirect("/login1");
//     }
//   } catch (error) {
//     console.error(error);
//     res.status(500).send("Internal Server Error");
//   }
// });



// create a new use in out database
app.post('/register1', async (req, res) => {
  try {
    const password = req.body.password;
    const cpassword = req.body.cfmpassword;
    if (password === cpassword) {
      const registeremployee = new Register({
        name: req.body.name,
        email: req.body.email,
        number: req.body.number,
        age: req.body.age,
        gender: req.body.gender,
        password: password,
        cfmpassword: cpassword
      });
      const registered = await registeremployee.save();
      res.status(201).render('register1', { successMessage: 'Registered Successfully' });
    } else {
      res.render('register1', { errorMessage: 'Password does not match' });
    }
  } catch (error) {
    res.status(400).send(error);
  }
});

// Login route
app.post("/login1", async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    const user = await Register.findOne({ email: email });

    if (user) {
      if (user.password === password) {
        // Check if the user has a profile picture, if not, set a default one
        if (!user.profilePicture) {
          // Set a default profile picture URL
          user.profilePicture = "https://th.bing.com/th/id/OIP.Q00nSLTKEcoO5wUt7_dUmAAAAA?rs=1&pid=ImgDetMain";
        }

        req.session.user = user; // Store user in session upon successful login
        const doctors = await doc.find();
        return res.status(201).render("index", { user: user, doctors: doctors });

        // res.status(201).render("index", { user: user });
      } else {
        res.render('login1', { errorMessage: 'Invalid Password' });
      }
    } else {
      res.render('login1', { errorMessage: 'User Not Found' });
    }
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
});


app.post("/update-profile-picture", upload.single("profilePicture"), async (req, res) => {
  try {
    const user = req.session.user;

    // Check if a file was uploaded
    if (req.file) {
      // Handle the file as needed (save it to storage, update the user's profile picture URL, etc.)
      // For simplicity, let's update the profilePicture to a base64 representation of the uploaded image
      const base64Image = req.file.buffer.toString("base64");
      user.profilePicture = `data:${req.file.mimetype};base64,${base64Image}`;
      // Save the updated user to the database or session, depending on your setup
      // ...

      res.redirect("/profile"); // Redirect to the profile page after updating the picture
    } else {
      res.status(400).send("No file was uploaded.");
    }
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
});

// forget pass
app.post("/pass", async (req, res) => {
  const { email, password, cfmpassword } = req.body;

  try {
    // Check if the user with the provided email exists
    const user = await Register.findOne({ email });

    if (!user) {
      return res.render('password', { errorMessage: 'User not found' });
    }
    if (password === cfmpassword) {
      // Update the user's password (you might want to hash the password in a real-world scenario)
      user.password = password;
      user.cfmpassword = cfmpassword;
      await user.save();

      // Display success message
      return res.render('password', { successMessage: 'Password reset successfully' });
    } else {
      return res.render('password', { errorMessage: 'Password doesnot match' });
    }
  } catch (error) {
    console.error(error);
    return res.render('password', { errorMessage: 'Internal Server Error' });
  }
});


// delete account
app.post('/del', async (req, res) => {
  try {
    const userId = req.session.user._id;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.error(`Invalid user ID: ${userId}`);
      return res.status(404).render('error', { errorMessage: 'Invalid user ID' });
    }

    // Find and remove the user by ID
    const deletedUser = await Register.findByIdAndDelete(userId);

    if (!deletedUser) {
      console.error(`User not found for ID: ${userId}`);
      return res.status(404).render('error', { errorMessage: 'User not found' });
    }

    // Destroy the session after deleting the account
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session:', err);
        res.status(500).send('Internal Server Error');
      } else {
        // Pass the success message to the home page as a query parameter
        res.redirect('/?successMessage=' + encodeURIComponent('Your account has been successfully deleted.'));
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});

// doctor register data fatching
app.post('/docregi', async (req, res) => {
  try {
    const registerDoc = new doc({

      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      age: req.body.age,
      specialization: req.body.specialization,
      yojoin: req.body.yojoin,
      qualification: req.body.qualification,
      qualification_starty: req.body.qualification_starty,
      qualification_endy: req.body.qualification_endy,
      experience: req.body.experience,
      gender: req.body.gender,
      image: req.body.image,
      password: req.body.password,
      cpassword: req.body.cpassword
    });
    const docregistered = await registerDoc.save();
    res.status(201).render("index");
  } catch (error) {
    res.status(400).send(error);
  }
});



app.post('/search', async (req, res) => {
  try {
    const searchQuery = req.body.search;

    // Check if searchQuery is not empty
    if (!searchQuery) {
      return res.render('search', { searched: true, doctors: [] });
    }

    // Use a regex to perform a case-insensitive search on both name and specialization
    const doctors = await doc.find({
      $or: [
        { name: { $regex: `^${searchQuery}`, $options: 'i' } },
        { specialization: { $regex: `^${searchQuery}`, $options: 'i' } },
      ],
    });
    // Pass the searched variable to the view
    res.render('search', { doctors: doctors, searched: true });
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
});



app.get('/doctor-details/:doctorId', async (req, res) => {
  try {
    if (!req.params.doctorId) {
      // Handle the case where doctorId is not provided in the URL
      return res.status(400).render('error', { errorMessage: 'Doctor ID is required' });
    }

    const doctorId = req.params.doctorId;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      console.error(`Invalid doctor ID: ${doctorId}`);
      return res.status(404).render('error', { errorMessage: 'Invalid doctor ID' });
    }

    const doctor = await doc.findById(doctorId);

    if (!doctor) {
      console.error(`Doctor not found for ID: ${doctorId}`);
      return res.status(404).render('error', { errorMessage: 'Doctor not found' });
    }

    // const feedbacks = await Feedback.find({ doctorId });
    const feedbacks = await Feedback.find({ doctorId }).populate('userId');


    res.render('doctor-details', { doctor, feedbacks });

    // res.render('doctor-details', { doctor });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});


app.get('/doctor-details/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.error(`Invalid doctor ID: ${userId}`);
      return res.status(404).render('error', { errorMessage: 'Invalid doctor ID' });
    }

    const user = await Register.findById(userId);

    if (!user) {
      console.error(`Doctor not found for ID: ${userId}`);
      return res.status(404).render('error', { errorMessage: 'Doctor not found' });
    }

    res.render('doctor-details', { user });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});

hbs.registerHelper('times', function (n, block) {
  let accum = '';
  for (let i = 0; i < n; ++i) {
    accum += block.fn(i);
  }
  return accum;
});
hbs.registerHelper('subtract', function (a, b) {
  return a - b;
});

// Middleware for user authentication
function isAuthenticated(req, res, next) {
  if (req.session.user) {
    // User is logged in, proceed to the next middleware
    next();
  } else {
    // User is not logged in, redirect to login page
    res.redirect('/login1');
  }
}


app.post('/bookAppointment', isAuthenticated, async (req, res) => {
  try {
    const userName = req.body.fullname;
    const userEmail = req.body.email;
    const userPhone = req.body.phone;
    const preferredDate = req.body.Preferreddate;
    const preferredTime = req.body.Preferredtime;
    const doctorId = req.body.doctorId;
    const userId = req.session.user._id;

    // Fetch the selected doctor
    const doctor = await doc.findById(doctorId);
    if (!doctor) {
      // Handle case where doctor is not found
      return res.status(404).send('Doctor not found');
    }

    // Check if the selected date is in the future
    const currentDate = new Date();
    const selectedDate = new Date(preferredDate);
    if (selectedDate < currentDate) {
      return res.render('doctor-details', { doctor, errorMessage: 'Please select a future date for the appointment.' });
    }

    const selectedTime = new Date(`2000-01-01 ${preferredTime}`);
    const officeStartTime = new Date(`2000-01-01 10:00 AM`);
    const officeEndTime = new Date(`2000-01-01 6:00 PM`);
    if (selectedTime < officeStartTime || selectedTime > officeEndTime) {
      return res.render('doctor-details', { doctor, errorMessage: 'Appointments are available only between 10 am to 6 pm.' });
    }

    // Check appointment availability
    const existingAppointment = await Appointment.findOne({
      doctorId,
      preferredDate,
      preferredTime,
    });

    if (existingAppointment) {
      // If appointment is already booked, display an error message
      return res.render('doctor-details', { doctor, errorMessage: 'Appointment is already booked for this date and time. Please choose another slot.' });
    }

    // Create a new Appointment instance
    const appointment = new Appointment({
      userName,
      userEmail,
      userPhone,
      preferredDate,
      preferredTime,
      doctorId,
      userId,
    });

    // Save the appointment data to the database
    await appointment.save();

    // Render the doctor details page with a success message
    return res.render('doctor-details', { doctor, successMessage: 'Appointment booked successfully!' });
  } catch (error) {
    console.error(error);
    return res.status(500).send('Internal Server Error');
  }
});

// Route to handle feedback submission
app.post('/submit-feedback', isAuthenticated, async (req, res) => {
  try {
    const doctorId = req.body.doctorId;
    const userId = req.body.userId;
    const rating = req.body.rating;
    const feedbackText = req.body.feedbackText;

    // Validate rating (example: between 1 and 5)
    if (rating < 1 || rating > 5) {
      return res.status(400).send("Invalid rating");
    }

    // Validate feedback text length (adjust as needed)
    if (feedbackText.length > 500) {
      return res.status(400).send("Feedback text is too long");
    }

    // Save the feedback
    const feedback = new Feedback({
      rating,
      feedbackText,
      doctorId,
      userId,
    });

    await feedback.save();

    // Fetch user details
    const user = await Register.findById(userId);

    // Redirect back to the doctor details page after feedback submission
    res.redirect(`/doctor-details/${doctorId}`);
  } catch (error) {
    console.error(error);
    // Handle errors and redirect with an error message
    res.status(500).send("Internal Server Error");
  }
});




// ------user profile----------
// Logout route aslo added
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
    } else {
      res.redirect("/");
    }
  });
});

//user side cancel appoimnet
hbs.registerHelper('isPastDate', function (dateString) {
  const currentDate = new Date();
  const appointmentDate = new Date(dateString);
  return appointmentDate < currentDate;
});


// Route to handle updating the user profile
app.post("/update-profile", async (req, res) => {
  try {
      const userId = req.session.user._id;

      // Check if the provided ID is a valid ObjectId
      if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(404).render('error', { errorMessage: 'Invalid doctor ID' });
      }

      const user = await Register.findById(userId);

      const { name, email, age, no } = req.body;
      if (user) {
          // Update user profile fields based on the form data
          user.name = req.body.name;
          user.email = req.body.email;
          user.age = req.body.age;
          user.phone = req.body.no;

          // Save the updated user profile
          await user.save();

          return res.json({ success: true, successMessage: 'Profile reset successfully', profile: user });

      } else {
          console.log("Doctor not found");
          res.status(404).send("User not found");
      }
  } catch (error) {
      console.error('Error updating profile:', error);
      return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});


app.post("/cancel-Appointment", async (req, res) => {
  try {
      const appointmentId = req.body.appointmentId;

      // Fetch the appointment by ID
      const appointment = await Appointment.findById(appointmentId);

      // Check if the appointment exists
      if (!appointment) {
          return res.status(404).json({ error: 'Appointment not found' });
      }

      // Update the 'canceledByUser' property of the appointment in the database
      appointment.canceledByUser = true;
      await appointment.save();

      res.status(200).json({ message: 'Appointment canceled successfully' });
  } catch (error) {
      console.error('Error canceling appointment:', error);
      res.status(500).json({ error: 'An error occurred while canceling the appointment' });
  }
});







//...................................doctor side .............................................

//doctor login
app.get('/doc-login', (req, res) => {
  res.render('doc-login');
});

// app.get('/doc-dashboard', protectDoctorRoutes, async  (req, res) => {
//   try {
//       const doctorId = req.session.doctor._id;

//       // Check if the provided ID is a valid ObjectId
//       if (!mongoose.Types.ObjectId.isValid(doctorId)) {
//           return res.status(404).render('error', { errorMessage: 'Invalid doctor ID' });
//       }

//       const doctor = await doc.findById(doctorId);

//       if (!doctor) {
//           return res.status(404).render('error', { errorMessage: 'Doctor not found' });
//       }

//       // Set the default date to today's date
//       const currentDate = new Date().toISOString().split('T')[0];

//       // Fetch appointments for the logged-in doctor on the current date, populating user details
//       const doctorAppointments = await Appointment.find({
//           doctorId,
//           preferredDate: currentDate,
//       }).populate('userId');

//       res.render("doc-dashboard", { doctor, doctorId, doctorAppointments });
//   } catch (error) {
//       console.error(error);
//       res.status(500).render('error', { errorMessage: 'Internal Server Error' });
//   }
// });

//doctor dashboard


app.get('/doc-dashboard', protectDoctorRoutes, async (req, res) => {
  try {
    const doctorId = req.session.doctor._id;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(404).render('error', { errorMessage: 'Invalid doctor ID' });
    }

    const doctor = await doc.findById(doctorId);

    if (!doctor) {
      return res.status(404).render('error', { errorMessage: 'Doctor not found' });
    }

    // Fetch appointments for the logged-in doctor, populating user details
    const doctorAppointments = await Appointment.find({ doctorId }).populate('userId');

    // Check if the appointment is past or within the next hour

    res.render("doc-dashboard", { doctor, doctorId, doctorAppointments });
  } catch (error) {
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});

router.get('/api/user-appointments', async (req, res) => {
  try {
    const user = req.session.user;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userId = user._id;
    const appointments = await Appointment.find({ userId: userId }).populate('doctorId');

    if (!appointments) {
      return res.status(404).json({ error: 'Appointments not found' });
    }

    res.json(appointments);
  } catch (error) {
    // console.error('Error fetching user appointments:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


router.get('/api/doctor-appointments', protectDoctorRoutes, async (req, res) => {
  try {
    const doctorId = req.session.doctor._id;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(404).json({ error: 'Invalid doctor ID' });
    }

    // Fetch appointments for the logged-in doctor, populating user details
    const doctorAppointments = await Appointment.find({ doctorId }).populate('userId');

    res.json(doctorAppointments);
  } catch (error) {
    console.error('Error fetching doctor appointments:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


// dcotor profile
//Route to handle marking appointments as completed

function formatDateToCompare(date) {
  return date.toISOString().split('T')[0]; // Format date as YYYY-MM-DD
}

hbs.registerHelper('isFutureOrSameDate', function (date) {
  const currentDate = formatDateToCompare(new Date());
  const appointmentDate = formatDateToCompare(new Date(date));

  return currentDate <= appointmentDate;
})

hbs.registerHelper('isPastDate', function (dateString) {
  const currentDate = new Date();
  const appointmentDate = new Date(dateString);

  return appointmentDate < currentDate;
});

hbs.registerHelper('isToday', function (dateString) {
  const today = new Date();
  const appointmentDate = new Date(dateString);

  return (
    today.getDate() === appointmentDate.getDate() &&
    today.getMonth() === appointmentDate.getMonth() &&
    today.getFullYear() === appointmentDate.getFullYear()
  );
});

app.post('/markCompleted', async (req, res) => {
  try {
    const appointmentId = req.body.appointmentId;

    // Update the 'completed' property of the appointment in the database
    await Appointment.findByIdAndUpdate(appointmentId, { completed: true });

    res.status(200).send('Appointment marked as completed successfully');
  } catch (error) {
    console.error('Error marking appointment as completed:', error);
    res.status(500).send('Internal Server Error');
  }
});


app.get('/doctor-profile', async (req, res) => {
  try {
    const doctor = req.session.doctor;

    if (doctor) {
      res.render('doctor-profile', { doctor });
    } else {
      // Redirect to the doctor login page if the doctor is not logged in
      res.redirect('/doc-login');
    }
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});

// Add this route for doctor login
app.post("/doc-login", async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    // Find the doctor by email
    const doctor = await doc.findOne({ email: email });

    if (doctor) {
      // Check if the provided password matches the stored password
      if (doctor.password === password) {
        // Store the doctor's information in the session
        req.session.doctor = doctor;

        // Redirect to the doctor's profile page on successful login
        res.redirect("/doc-dashboard");
      } else {
        // Password is incorrect
        res.render('doc-login', { errorMessage: 'Invalid Password' });
      }
    } else {
      // Doctor not found
      res.render('doc-login', { errorMessage: 'User Not Found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

//logout doctor
app.post('/doc-logout', (req, res) => {
  // Destroy the session
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
      res.status(500).send('Internal Server Error');
    } else {
      // Redirect to login page after successful logout
      res.redirect('/doc-login');
      res.status(200).end();
    }
  });
});

// del account

app.post('/doc-del', protectDoctorRoutes, async (req, res) => {
  try {
    const doctorId = req.session.doctor._id;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      console.error(`Invalid user ID: ${doctorId}`);
      return res.status(404).render('error', { errorMessage: 'Invalid user ID' });
    }

    // Find and remove the user by ID
    const deletedUser = await doc.findByIdAndDelete(doctorId);

    if (!deletedUser) {
      console.error(`User not found for ID: ${doctorId}`);
      return res.status(404).render('error', { errorMessage: 'User not found' });
    }

    // Destroy the session after deleting the account
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session:', err);
        res.status(500).send('Internal Server Error');
      } else {
        // Pass the success message to the home page as a query parameter
        res.redirect('/?successMessage=' + encodeURIComponent('Your account has been successfully deleted.'));
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});
function protectDoctorRoutes(req, res, next) {
  if (req.session && req.session.doctor) {
    next();
  } else {
    res.redirect('/doc-login');
  }
}


// forget pass
app.post("/docpass", async (req, res) => {
  const { email, password, cpassword } = req.body;

  try {
    // Check if the user with the provided email exists
    const doctor = await doc.findOne({ email });

    if (!doctor) {
      return res.render('password', { errorMessage: 'User not found' });
    }
    if (password === cpassword) {
      // Update the user's password (you might want to hash the password in a real-world scenario)
      doctor.password = password;
      doctor.cpassword = cpassword;
      await doctor.save();

      // Display success message
      return res.render('doc-pass', { successMessage: 'Password reset successfully' });
    } else {
      return res.render('doc-pass', { errorMessage: 'Password doesnot match' });
    }
  } catch (error) {
    console.error(error);
    return res.render('doc-pass', { errorMessage: 'Internal Server Error' });
  }
});


app.post("/update-doc", async (req, res) => {
  try {
      const doctorId = req.session.doctor._id;

      // Check if the provided ID is a valid ObjectId
      if (!mongoose.Types.ObjectId.isValid(doctorId)) {
          return res.status(404).render('error', { errorMessage: 'Invalid doctor ID' });
      }

      const doctor = await doc.findById(doctorId);

      const { name, email, age, no } = req.body;
      if (doctor) {
          // Update user profile fields based on the form data
          doctor.name = req.body.name;
          doctor.email = req.body.email;
          doctor.age = req.body.age;
          doctor.phone = req.body.no;

          // Save the updated user profile
          await doctor.save();

          return res.json({ success: true, successMessage: 'Profile reset successfully', profile: doctor });

      } else {
          console.log("Doctor not found");
          res.status(404).send("User not found");
      }
  } catch (error) {
      console.error('Error updating profile:', error);
      return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Add this route for doctor side canceling appointments
app.post("/cancelAppointment", async (req, res) => {
  try {
    const appointmentId = req.body.appointmentId;

    // Fetch the appointment by ID
    const appointment = await Appointment.findById(appointmentId);

    // Check if the appointment exists
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Check if the appointment date is in the future
    const currentDate = new Date();
    if (appointment.preferredDate < currentDate) {
      return res.status(400).json({ error: 'Cannot cancel past appointments' });
    }

    // Update the 'canceled' property of the appointment in the database
    appointment.canceled = true;
    await appointment.save();

    res.status(200).json({ message: 'Appointment canceled successfully' });
  } catch (error) {
    console.error('Error canceling appointment:', error);
    // res.status(500).json({ error: 'Internal Server Error' });
    res.status(500).json({ error: 'An error occurred while canceling the appointment', details: error.message });

  }
});





// ------------------------------------admin side--------------------------------------
//login


app.get('/admin-login', (req, res) => {
  res.render('admin-login');
});

app.post("/admin-login", (req, res) => {
  try {
    const username = req.body.name;
    const password = req.body.password;
    const adminUsername = "admin";
    const adminPassword = "admin";

    if (username === adminUsername) {
      if (password === adminPassword) {
        // Allow login only if the username and password match the admin credentials
        return res.redirect('/dashboard');
      } else {
        res.render('admin-login', { errorMessage: 'Invalid Password' });
      }
    } else {
      res.render('admin-login', { errorMessage: 'Invalid Username' });
    }

  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});

//dashboard
app.get('/dashboard', async (req, res) => {
  try {
    // Fetch specific fields from all doctors in the database
    const doctors = await doc.find({}, 'name email phone specialization active');

    // Fetch specific fields from all users in the database
    const users = await Register.find({}, 'name email  number gender');

    // Render the dashboard template with the fetched data
    res.render('dashboard', { doctors, users });
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).send('Internal Server Error');
  }
});
// Add this route to app.js
app.post('/toggle-doctor-status/:id', async (req, res) => {
  try {
    const doctorId = req.params.id;
    const currentStatus = req.body.currentStatus;

    // Find the doctor by ID
    const doctor = await doc.findById(doctorId);

    // Toggle the doctor's status
    doctor.active = !currentStatus;

    // Save the changes to the database
    await doctor.save();

    // Send a success response
    res.json({ success: true, newStatus: doctor.active });
  } catch (error) {
    console.error('Error toggling doctor status:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});


// Add this route to your app.js or index.js file
app.get('/edit-doctor/:doctorId', async (req, res) => {
  try {
    const doctorId = req.params.doctorId;

    // Fetch the doctor's information based on the ID
    const doctor = await doc.findById(doctorId);

    if (!doctor) {
      // Handle the case where the doctor is not found
      return res.status(404).render('error', { errorMessage: 'Doctor not found' });
    }

    // Render the edit-doctor view with the doctor's information
    res.render('edit-doctor', { doctor });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});



// Add this route to your app.js or index.js file
app.post('/update-doctor/:doctorId', async (req, res) => {
  try {
    const doctorId = req.params.doctorId;

    // Fetch the doctor by ID
    const doctor = await doc.findById(doctorId);

    if (!doctor) {
      // Handle the case where the doctor is not found
      return res.status(404).json({ success: false, error: 'Doctor not found' });
    }

    // Update the doctor's information based on the form data
    doctor.name = req.body.name;
    doctor.email = req.body.email;
    doctor.phone = req.body.phone;
    doctor.age = req.body.age;
    doctor.yojoin = req.body.yojoin;
    doctor.specialization = req.body.specialization;
    doctor.qualification = req.body.qualification;
    doctor.qualification_starty = req.body.qualification_starty;
    doctor.qualification_endy = req.body.qualification_endy;


    // Save the updated information
    await doctor.save();

    // Redirect with a success query parameter
    res.redirect(`/edit-doctor/${doctorId}?success=true`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

app.delete('/delete-doctor/:doctorId', async (req, res) => {
  try {
    const doctorId = req.params.doctorId;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      console.error(`Invalid doctor ID: ${doctorId}`);
      return res.status(404).json({ success: false, error: 'Invalid doctor ID' });
    }

    // Find the doctor by ID and delete
    const deletedDoctor = await doc.findByIdAndDelete(doctorId);

    if (!deletedDoctor) {
      console.error(`Doctor not found for ID: ${doctorId}`);
      return res.status(404).json({ success: false, error: 'Doctor not found' });
    }

    // Optionally, you can perform additional cleanup or logging here

    res.json({ success: true, message: `Doctor ${deletedDoctor.name} deleted successfully` });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});



// Add this route to your app.js or index.js file
app.get('/edit-user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    // Fetch the user's information based on the ID
    const user = await Register.findById(userId);

    if (!user) {
      // Handle the case where the user is not found
      return res.status(404).render('error', { errorMessage: 'User not found' });
    }

    // Render the edit-user view with the user's information
    res.render('edit-user', { user });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { errorMessage: 'Internal Server Error' });
  }
});

// Add this route to your app.js or index.js file
app.post('/update-user/:userId', async (req, res) => {
  try {


    const userId = req.params.userId;

    // Fetch the user by ID
    const user = await Register.findById(userId);

    if (!user) {
      // Handle the case where the user is not found
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Update the user's information based on the form data
    user.name = req.body.name;
    user.email = req.body.email;
    user.number = req.body.number;
    user.age = req.body.age;
    user.gender = req.body.gender;

    // Save the updated information
    await user.save();

    // Redirect with a success query parameter
    res.redirect(`/edit-user/${userId}?success=true`);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Add this route to your app.js or index.js file
app.delete('/delete-user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    // Check if the provided ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.error(`Invalid user ID: ${userId}`);
      return res.status(404).json({ success: false, error: 'Invalid user ID' });
    }

    // Find the user by ID and delete
    const deletedUser = await Register.findByIdAndDelete(userId);

    if (!deletedUser) {
      console.error(`User not found for ID: ${userId}`);
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Optionally, you can perform additional cleanup or logging here

    res.json({ success: true, message: `User ${deletedUser.name} deleted successfully` });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});



// Route to fetch feedback for all doctors
app.get('/api/all-doctors-feedback', async (req, res) => {
  try {
    // Fetch feedback data for all doctors
    const allFeedback = await Feedback.find().populate('doctorId').populate('userId');
    res.json(allFeedback);
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});
// Assuming you have necessary imports and setup for Express and Mongoose

// Route to delete feedback by ID
app.delete('/api/delete-feedback/:id', async (req, res) => {
  try {
      const feedbackId = req.params.id;
      // Find the feedback by ID and delete it
      const deletedFeedback = await Feedback.findByIdAndDelete(feedbackId);
      if (!deletedFeedback) {
          return res.status(404).json({ error: 'Feedback not found' });
      }
      // If deletion is successful, send a success response
      res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
      console.error('Error deleting feedback:', error);
      // If there's an error, send an error response
      res.status(500).json({ error: 'Internal Server Error' });
  }
});




//for report
// Fetch all doctors for dynamic dropdown

const fetchDoctors = async () => {
  try {
    return await doc.find({}, 'name');
  } catch (error) {
    console.error(error);
    throw new Error('Error fetching doctors');
  }
};
// Define the dateHasPassed helper function
hbs.registerHelper('dateHasPassed', function(dateString) {
  const date = new Date(dateString);
  const currentDate = new Date();
  return date < currentDate;
});

// Fetch appointments for the selected doctor within the date range
const fetchAppointments = async (doctorId, startDate, endDate) => {
  try {
    return await Appointment.find({
      doctorId,
      preferredDate: { $gte: startDate, $lte: endDate },
    });
  } catch (error) {
    console.error(error);
    throw new Error('Error fetching appointments');
  }
};


// Handle GET requests for generating reports
app.get('/generateReport', async (req, res) => {
  try {
    const doctors = await fetchDoctors();
    res.render('generateReport', { doctors });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});


// Handle POST requests for generating reports
app.post('/generateReport', async (req, res) => {
  try {
    const doctorId = req.body.doctor;
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(req.body.endDate);

    const doctors = await fetchDoctors();
    const doctor = await doc.findById(doctorId);
    const appointments = await fetchAppointments(doctorId, startDate, endDate);

    // Format the dates before rendering the report
    const formattedStartDate = startDate.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const formattedEndDate = endDate.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });

    // Render the report with doctor and appointment details
    res.render('report', { doctors: [], doctor, doctors, appointments, formattedStartDate, formattedEndDate });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

app.listen(port, () => {
  console.log('server is running at port no 3000');
});
