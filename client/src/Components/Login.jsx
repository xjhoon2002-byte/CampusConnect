import { useEffect } from 'react';
import {Alert, Button, Col, Container, FormGroup, Label, Row, Spinner} from 'reactstrap';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import { LoginValidation } from '../Validations/LoginValidation';
import { login,resetStatus } from '../Features/UserSlice';
import { useSelector,useDispatch } from 'react-redux';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { FaRegCalendarAlt, FaArrowLeft } from 'react-icons/fa';

const roles=[
    {value:'student',label:'Student',letter:'S',desc:'Access your events, clubs, and saved seats.'},
    {value:'admin',label:'Admin',letter:'A',desc:'Create and manage campus events. Institutional admin account required.'}
];

const Login =()=>{

    const {user,isLoading,isError,message}=useSelector((state)=>state.user);
    const dispatch=useDispatch();
    const navigate=useNavigate();
    const location=useLocation();
    const justRegistered=location.state?.registered;

    useEffect(()=>{
        dispatch(resetStatus());
    },[dispatch]);

    const handleLogin=async(values,{resetForm})=>{
        dispatch(resetStatus());
        const result=await dispatch(login(values));
        if(login.fulfilled.match(result)){
            resetForm();
            navigate("/",{replace:true});
        }
    }

    if(user) return <Navigate to="/" replace/>;

    return(
        <div className='login-page'>
            <Container fluid className='p-0'>
                <Row className='g-0 min-vh-100'>

                    {/* Left side : branding */}
                    <Col lg='5' className='login-hero d-none d-lg-flex'>
                        <div className='login-brand'>
                            <span className='login-brand-icon'><FaRegCalendarAlt/></span>
                            <span>campusConnect</span>
                        </div>

                        <div className='login-hero-text'>
                            <h1>Your campus life, all<br/>in one place.</h1>
                            <p>Find events and save your seat — built by students, for students.</p>
                        </div>

                        <div className='login-testimonial'>
                            <p className='login-quote'>"I found my study group and two clubs in my first week. Super easy to use!"</p>
                            <p className='login-author'>Maryam · Computing, Year 2</p>
                        </div>
                    </Col>

                    {/* Right side : login form */}
                    <Col xs='12' lg='7' className='login-form-side'>
                        <div className='login-form-wrap'>
                            <Link to="/" className='login-back'>
                                <FaArrowLeft/> Back to home
                            </Link>

                            <h2 className='login-title'>Welcome back 👋</h2>
                            <p className='login-subtitle'>Choose your account role. Admin access requires an authorised institutional account.</p>

                            <Formik
                                initialValues={{role:'student',email:'',password:''}}
                                validationSchema={LoginValidation}
                                onSubmit={handleLogin}
                            >
                                {({values})=>(
                                    <Form>
                                        {justRegistered && !isError && (<Alert color="success">Account created. Log in to continue.</Alert>)}
                                        {isError && (<Alert color="danger">{message}</Alert>)}

                                        <Label className='login-label'>Select your role</Label>
                                        <div className='role-grid'>
                                            {roles.map((r)=>(
                                                <label key={r.value} className={values.role===r.value?'role-card active':'role-card'}>
                                                    <Field type="radio" name="role" value={r.value} className='role-input'/>
                                                    <div className='role-head'>
                                                        <span className='role-badge'>{r.letter}</span>
                                                        <span>{r.label}</span>
                                                    </div>
                                                    <p className='role-desc'>{r.desc}</p>
                                                </label>
                                            ))}
                                        </div>
                                        <ErrorMessage name="role" component="p" className='field-error'/>

                                        <FormGroup>
                                            <Label for="email" className='login-label'>Campus email</Label>
                                            <Field id="email" name="email" type="email" placeholder="Enter your Email" className='form-control login-input'/>
                                            <ErrorMessage name="email" component="p" className='field-error'/>
                                        </FormGroup>
                                        <FormGroup>
                                            <Label for="password" className='login-label'>Password</Label>
                                            <Field id="password" name="password" type="password" placeholder="Enter your password" className='form-control login-input'/>
                                            <ErrorMessage name="password" component="p" className='field-error'/>
                                        </FormGroup>

                                        <Button color="primary" type="submit" className='login-btn w-100' disabled={isLoading}>
                                            {isLoading?(<>
                                                <Spinner size="sm" className='me-2'/>Authenticating...
                                            </>):("Log in")}
                                        </Button>
                                    </Form>
                                )}
                            </Formik>

                            <p className='login-footer'>
                                New to campusConnect? <Link to="/register">Create an account</Link>
                            </p>
                        </div>
                    </Col>

                </Row>
            </Container>
        </div>
    )
}
export default Login;
