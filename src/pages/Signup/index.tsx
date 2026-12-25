import PasswordInput from "../../components/PasswordInput";
import { NavLink, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Helmet } from "react-helmet";
import type {
  RegisterUserRequest,
  RegisterUserResponse,
} from "../../types/auth.types";
import { useRegisterUserMutation } from "../../rtk/sciles/AuthSlice";
import { toast } from "react-toastify";

const validationSchema = Yup.object({
  firstName: Yup.string()
    .min(2, "Minimum 2 characters")
    .max(50, "Maximum 50 characters")
    .required("First name is required"),

  lastName: Yup.string()
    .min(2, "Minimum 2 characters")
    .max(50, "Maximum 50 characters")
    .required("Last name is required"),

  email: Yup.string().email("Invalid email").required("Email is required"),

  password: Yup.string()
    .min(8, "Minimum 8 characters")
    .matches(/[A-Z]/, "Must contain at least one uppercase letter")
    .matches(/[a-z]/, "Must contain at least one lowercase letter")
    .matches(/[0-9]/, "Must contain at least one number")
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm password is required"),
});

export default function SignupPage() {
  const navigate = useNavigate();
  const [registerUser] = useRegisterUserMutation();

  return (
    <>
      <Helmet>
        <title>Sign Up | Istapio</title>
      </Helmet>

      <div className="min-h-screen account-bg flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-100 p-8 rounded-2xl shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold text-slate-900">
              Welcome back to{" "}
              <NavLink to="/" className="text-[var(--primary-color)]">
                Istapio
              </NavLink>
            </h2>
          </div>

          <Formik
            initialValues={{
              firstName: "",
              lastName: "",
              email: "",
              password: "",
              confirmPassword: "",
            }}
            validationSchema={validationSchema}
            onSubmit={async (values) => {
              const data: RegisterUserRequest = {
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                password: values.password,
              };
              try {
                toast.info("Registering user...");
                const response: RegisterUserResponse =
                  await registerUser(data).unwrap();
                toast.success(response.message);
                sessionStorage.setItem("email", values.email);
                navigate("/verify-email");
              } catch (error) {
                toast.error(
                  (error as { data?: { detail?: string } })?.data?.detail ||
                    "Registration failed",
                );
              }
            }}
          >
            {({ touched, errors, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="firstName"
                    className="text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    First Name
                  </label>
                  <Field
                    autoComplete="given-name"
                    id="firstName"
                    aria-invalid={Boolean(
                      touched.firstName && errors.firstName,
                    )}
                    aria-describedby="firstName-error"
                    name="firstName"
                    placeholder="John"
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                      touched.firstName && errors.firstName
                        ? "border-red-500"
                        : "border-slate-200 focus:border-blue-500"
                    }`}
                  />

                  <div id="firstName-error" role="alert">
                    <ErrorMessage
                      name="firstName"
                      component="p"
                      className="text-xs text-red-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="lastName"
                    className="text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    Last Name
                  </label>
                  <Field
                    autoComplete="family-name"
                    id="lastName"
                    aria-invalid={Boolean(touched.lastName && errors.lastName)}
                    aria-describedby="lastName-error"
                    name="lastName"
                    placeholder="Doe"
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                      touched.lastName && errors.lastName
                        ? "border-red-500"
                        : "border-slate-200 focus:border-blue-500"
                    }`}
                  />

                  <div id="lastName-error" role="alert">
                    <ErrorMessage
                      name="lastName"
                      component="p"
                      className="text-xs text-red-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    Email
                  </label>
                  <Field
                    autoComplete="email"
                    id="email"
                    aria-invalid={Boolean(touched.email && errors.email)}
                    aria-describedby="email-error"
                    name="email"
                    type="email"
                    placeholder="john.doe@domain.com"
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                      touched.email && errors.email
                        ? "border-red-500"
                        : "border-slate-200 focus:border-blue-500"
                    }`}
                  />

                  <div id="email-error" role="alert">
                    <ErrorMessage
                      name="email"
                      component="p"
                      className="text-xs text-red-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="password"
                    className="text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    Password
                  </label>
                  <Field
                    as={PasswordInput}
                    autoComplete="new-password"
                    id="password"
                    aria-invalid={Boolean(touched.password && errors.password)}
                    aria-describedby="password-error"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                      touched.password && errors.password
                        ? "border-red-500"
                        : "border-slate-200 focus:border-blue-500"
                    }`}
                  />

                  <div id="password-error" role="alert">
                    <ErrorMessage
                      name="password"
                      component="p"
                      className="text-xs text-red-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="confirmPassword"
                    className="text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    Confirm Password
                  </label>
                  <Field
                    as={PasswordInput}
                    autoComplete="new-password"
                    id="confirmPassword"
                    aria-invalid={Boolean(
                      touched.confirmPassword && errors.confirmPassword,
                    )}
                    aria-describedby="confirmPassword-error"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                      touched.confirmPassword && errors.confirmPassword
                        ? "border-red-500"
                        : "border-slate-200 focus:border-blue-500"
                    }`}
                  />

                  <div id="confirmPassword-error" role="alert">
                    <ErrorMessage
                      name="confirmPassword"
                      component="p"
                      className="text-xs text-red-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition-all shadow-sm"
                >
                  Sign Up
                </button>
              </Form>
            )}
          </Formik>

          <p className="text-center text-xs text-slate-500">
            Do you have an account?{" "}
            <NavLink
              to="/login"
              className="text-blue-600 font-semibold hover:underline"
            >
              Sign in
            </NavLink>
          </p>
        </div>
      </div>
    </>
  );
}
