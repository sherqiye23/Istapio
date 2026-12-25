import { Helmet } from "react-helmet";
import { useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { useVerifyEmailMutation } from "../../rtk/sciles/AuthSlice";

const validationSchema = Yup.object({
    otpCode: Yup.string()
        .matches(/^\d{6}$/, "Code must be exactly 6 digits")
        .required("Verification code is required"),
});

export default function VerifyEmailPage() {
    const navigate = useNavigate();
    const [verifyEmail] = useVerifyEmailMutation();
    const email = sessionStorage.getItem("email");

    if (!email) {
        return (
            <>
                <Helmet>
                    <title>Verify Email | Istapio</title>
                </Helmet>

                <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-6 font-sans">
                    <div className="w-full max-w-md bg-white border border-slate-100 p-8 rounded-2xl shadow-sm space-y-6 text-center">
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-slate-900">
                                Verification session expired
                            </h2>

                            <p className="text-sm text-slate-500">
                                Please sign up again to verify your email address.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/signup")}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition-all shadow-sm"
                        >
                            Back to Sign Up
                        </button>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Helmet>
                <title>Verify Email | Istapio</title>
            </Helmet>

            <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-6 font-sans">
                <div className="w-full max-w-md bg-white border border-slate-100 p-8 rounded-2xl shadow-sm space-y-6">

                    {/* Header */}
                    <div className="text-center space-y-2">
                        <div className="mx-auto w-14 h-14 flex items-center justify-center rounded-full bg-blue-50">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.8}
                                stroke="currentColor"
                                className="w-7 h-7 text-blue-600"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21.75 6.75v10.5A2.25 2.25 0 0 1 19.5 19.5h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0l-7.5-4.615A2.25 2.25 0 0 1 2.25 6.993V6.75"
                                />
                            </svg>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900">
                            Verify your email
                        </h2>

                        <p className="text-sm text-slate-500">
                            We've sent a verification code to
                        </p>

                        <p className="text-sm font-semibold text-slate-800 break-all">
                            {email}
                        </p>
                    </div>

                    <Formik
                        initialValues={{
                            otpCode: "",
                        }}
                        validationSchema={validationSchema}
                        onSubmit={async (values, { setSubmitting }) => {
                            try {
                                toast.info("Verifying email...");
                                const response = await verifyEmail({
                                    email,
                                    otpCode: values.otpCode,
                                }).unwrap();
                                toast.success(response.message);
                                sessionStorage.removeItem("email");
                                navigate("/login");
                            } catch (error) {
                                toast.error(
                                    (error as {data?:{detail?:string}})?.data?.detail ||
                                    "Invalid or expired verification code."
                                );
                                
                            } finally {
                                setSubmitting(false);
                            }
                        }}
                    >
                        {({ touched, errors, isSubmitting }) => (
                            <Form className="space-y-5">

                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        Verification Code
                                    </label>

                                    <Field
                                        name="otpCode"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        placeholder="000000"
                                        onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                            e.currentTarget.value =
                                                e.currentTarget.value.replace(/\D/g, "");
                                        }}
                                        className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-center text-xl font-semibold tracking-[0.5em] focus:outline-none transition-all ${touched.otpCode && errors.otpCode
                                                ? "border-red-500"
                                                : "border-slate-200 focus:border-blue-500"
                                            }`}
                                    />

                                    <ErrorMessage
                                        name="otpCode"
                                        component="p"
                                        className="text-xs text-red-500 text-center"
                                    />

                                    {!errors.otpCode && (
                                        <p className="text-xs text-slate-400 text-center">
                                            Enter the 6-digit code sent to your email.
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm transition-all shadow-sm"
                                >
                                    {isSubmitting ? "Verifying..." : "Verify Email"}
                                </button>
                            </Form>
                        )}
                    </Formik>

                    {/* Back to signup */}
                    <p className="text-center text-xs text-slate-500">
                        Wrong email?{" "}
                        <button
                            type="button"
                            onClick={() => navigate("/signup")}
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            Sign up again
                        </button>
                    </p>
                </div>
            </div>
        </>
    );
}