import * as yup from 'yup';

export const LoginValidation = yup.object().shape({
    role: yup.string().required("Select your role..").oneOf(["student", "admin"], "Select a valid role.."),
    email: yup.string().trim().required("Email is required..").email("Enter valid email.."),
    password: yup.string().required("Enter Password..").min(6, "Password must be 6 chars")
});
