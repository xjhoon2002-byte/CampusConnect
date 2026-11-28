import * as yup from 'yup';

export const RegistrationValidation = yup.object().shape({
    uname: yup.string().required('Full name is required'),
    studentId: yup.string().required('Student ID is required'),
    email: yup.string().email('Enter a valid email').required('Email is required'),
    password: yup
        .string()
        .min(8, 'Password must be at least 8 characters')
        .required('Password is required'),
    dob: yup.string().required('Date of birth is required'),
    major: yup.string().required('Major is required'),
    year: yup.string().required('Select your year of study'),
});