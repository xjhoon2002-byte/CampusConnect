import { useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Alert } from 'reactstrap';
import { useSelector, useDispatch } from 'react-redux';
import { RegistrationValidation } from "../validations/RegistrationValidation";
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { register, resetStatus } from '../features/UserSlice';
import BrandMark from './BrandMark';
import { homePathForRole } from '../utils/eventFormat';
import '../Registration.css';


const departments = [
    'Fashion Design',
    'IT',
    'Engineering',
    'Pharmacy',
    'Photography',
    'Business',
    'Applied Science',
];

const Registration = () => {
    const { user, isLoading, isError, message } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(resetStatus());
    }, [dispatch]);

    const handleRegister = async (values, { resetForm }) => {
        dispatch(resetStatus());
        const result = await dispatch(register(values));
        if (register.fulfilled.match(result)) {
            resetForm();
            navigate('/login', { replace: true, state: { registered: true } });
        }
    };

    if (user) return <Navigate to={homePathForRole(user.role)} replace />;

    return (
        <div className="reg-page">

            {/* ===== Left pink panel ===== */}
            <div className="reg-left">
                <div className="reg-logo">
                    <span className="reg-logo-icon"><BrandMark /></span>
                    campusConnect
                </div>

                <div className="reg-left-text">
                    <h1>Student account registration</h1>
                    <p>
                        Join campusConnect to discover events, save seats, and connect
                        with student life on campus.
                    </p>
                </div>

                <div className="reg-quote">
                    <p>"I found my study group and two clubs in my first week. Super easy to use!"</p>
                    <span>Maryam · Computing, Year 2</span>
                </div>
            </div>

            {/* ===== Right form panel ===== */}
            <div className="reg-right">
                <div className="reg-form-box">

                    <Link to="/" className="reg-back">← Back to home</Link>

                    <h2>Create your student account</h2>
                    <p className="reg-subtitle">
                        Register as a student to join events. Admin accounts are provided by the institution.
                    </p>

                    <Formik
                        initialValues={{
                            uname: '',
                            studentId: '',
                            email: '',
                            password: '',
                            dob: '',
                            department: 'Fashion Design',
                            year: '',
                        }}
                        validationSchema={RegistrationValidation}
                        onSubmit={handleRegister}
                    >
                        <Form>
                            {isError && <Alert color="danger">{message}</Alert>}

                            <div className="reg-row">
                                <div className="reg-field">
                                    <label htmlFor="uname">Full name</label>
                                    <Field id="uname" name="uname" type="text" placeholder="enter your name" />
                                    <ErrorMessage name="uname" component="p" className="reg-error" />
                                </div>
                                <div className="reg-field">
                                    <label htmlFor="studentId">Student ID</label>
                                    <Field id="studentId" name="studentId" type="text" placeholder="enter your ID" />
                                    <ErrorMessage name="studentId" component="p" className="reg-error" />
                                </div>
                            </div>

                            <div className="reg-field">
                                <label htmlFor="email">Student email</label>
                                <Field id="email" name="email" type="email" placeholder="name@utas.edu.om" />
                                <ErrorMessage name="email" component="p" className="reg-error" />
                            </div>

                            <div className="reg-row">
                                <div className="reg-field">
                                    <label htmlFor="password">Password</label>
                                    <Field id="password" name="password" type="password" placeholder="Min. 8 characters" />
                                    <ErrorMessage name="password" component="p" className="reg-error" />
                                </div>
                                <div className="reg-field">
                                    <label htmlFor="dob">Date of birth</label>
                                    <Field id="dob" name="dob" type="date" />
                                    <ErrorMessage name="dob" component="p" className="reg-error" />
                                </div>
                            </div>

                            <div className="reg-field">
                                <label htmlFor="department">Department</label>
                                <Field id="department" name="department" as="select">
                                    {departments.map((d) => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </Field>
                                <ErrorMessage name="department" component="p" className="reg-error" />
                            </div>

                            <div className="reg-field">
                                <label>Year of study</label>
                                <div className="reg-radios">
                                    {['1', '2', '3', '4'].map((y) => (
                                        <label key={y} className="reg-radio">
                                            <Field type="radio" name="year" value={y} />
                                            Year {y}
                                        </label>
                                    ))}
                                </div>
                                <ErrorMessage name="year" component="p" className="reg-error" />
                            </div>

                            <button type="submit" className="reg-btn" disabled={isLoading}>
                                {isLoading ? 'Creating account...' : 'Create student account'}
                            </button>

                            <p className="reg-login">
                                Already have an account? <Link to="/login">Log in</Link>
                            </p>
                        </Form>
                    </Formik>
                </div>
            </div>
        </div>
    );
};

export default Registration;