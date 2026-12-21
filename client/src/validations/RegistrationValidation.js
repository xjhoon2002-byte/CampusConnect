import * as yup from 'yup';

const DEPARTMENTS = [
  'Fashion Design',
  'IT',
  'Engineering',
  'Pharmacy',
  'Photography',
  'Business',
  'Applied Science',
];

// UTAS student emails and Gmail addresses are both accepted.
const STUDENT_EMAIL = /@(utas\.edu\.om|gmail\.com)$/i;

const ageOn = (birthDate) => {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const month = today.getMonth() - birthDate.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) age -= 1;
  return age;
};

export const RegistrationValidation = yup.object().shape({
  uname: yup
    .string()
    .trim()
    .min(3, 'Full name must be at least 3 characters')
    .max(60, 'Full name must be 60 characters or fewer')
    .required('Full name is required'),
  studentId: yup
    .string()
    .matches(/^[A-Za-z0-9]{6,10}$/, 'Student ID must be 6 to 10 letters or numbers')
    .required('Student ID is required'),
  email: yup
    .string()
    .trim()
    .email('Enter a valid email')
    .matches(STUDENT_EMAIL, 'Use your UTAS (@utas.edu.om) or Gmail (@gmail.com) email')
    .required('Email is required'),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Za-z]/, 'Password must include at least one letter')
    .matches(/\d/, 'Password must include at least one number')
    .required('Password is required'),
  dob: yup
    .string()
    .required('Date of birth is required')
    .test('valid-date', 'Enter a valid date of birth', (value) => {
      if (!value) return false;
      const date = new Date(value);
      return !Number.isNaN(date.getTime());
    })
    .test('age', 'Students must be at least 16 years old', (value) => {
      if (!value) return true;
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return true;
      const age = ageOn(date);
      return age >= 16 && age <= 100;
    }),
  department: yup
    .string()
    .oneOf(DEPARTMENTS, 'Select a valid department')
    .required('Department is required'),
  year: yup
    .string()
    .oneOf(['1', '2', '3', '4'], 'Select your year of study')
    .required('Select your year of study'),
});
