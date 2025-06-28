import React, { useState } from "react";
import { Link } from "react-router-dom";

const RegisterForm = () => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    phone: "",
    nationalCode: "",
    firstName: "",
    lastName: "",
    isLawyer: false,
  });
  const [code, setCode] = useState(["", "", "", "", ""]);
  const [timer, setTimer] = useState(8);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setStep(2);
    handleStartTimer();
  };

  const handleCodeChange = (e, idx) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    if (val.length > 1) return;
    const newCode = [...code];
    newCode[idx] = val;
    setCode(newCode);
    if (val && idx < 4) {
      document.getElementById(`code-${idx + 1}`).focus();
    }
  };

  const handleResendCode = () => {
    setTimer(60);
    handleStartTimer();
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
  };

  React.useEffect(() => {
    let interval = null;
    if (step === 2 && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleStartTimer = () => {
    setTimer(60);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-10 flex items-center justify-center flex-col">
        <h2 className="text-2xl font-bold text-center mb-8 text-white bg-blue-600 rounded-lg py-2 w-3/4">
          ثبت نام در وکیل تو
        </h2>

        {step === 1 && (
          <form onSubmit={handleRegister} className="flex flex-col justify-center items-center " dir="rtl">
            <input
              type="text"
              name="phone"
              placeholder="شماره تلفن خود را وارد کنید مثلا: ...0912"
              className="w-full p-3 rounded-lg border mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-right"
              value={form.phone}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="nationalCode"
              placeholder="کدملی خود را وارد کنید"
              className="w-full p-3 rounded-lg border mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500  text-right"
              value={form.nationalCode}
              onChange={handleChange}
              required
            />
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                name="firstName"
                placeholder="نام"
                className="w-1/2 p-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500  text-right"
                value={form.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="نام خانوادگی"
                className="w-1/2 p-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500  text-right"
                value={form.lastName}
                onChange={handleChange}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition mb-4"
            >
              ادامه
            </button>
            <div className="flex items-center gap-2 mb-2">
              <label htmlFor="isLawyer" className="font-bold">
                آیا وکیل هستید؟ بله، وکیل هستم
              </label>
              <input
                type="checkbox"
                name="isLawyer"
                id="isLawyer"
                checked={form.isLawyer}
                onChange={handleChange}
                className="w-4 h-4"
              />
            </div>
            <div className="text-s text-gray-500 text-center font-bold">
              در وکیل تو ثبت نام کرده اید؟{" "}
              <Link to="/login" className="text-blue-600 ">
              وارد شوید
            </Link>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyCode} className="flex flex-col items-center">
            <p className="mb-6 text-center text-gray-700">
              برای ساخت حساب جدید لطفا کد پیامک شده را وارد نمایید
            </p>
            <div className="flex gap-3 mb-5">
              {code.map((digit, idx) => (
                <input
                  key={idx}
                  id={`code-${idx}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  className="w-12 h-12 text-center text-xl rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={digit}
                  onChange={(e) => handleCodeChange(e, idx)}
                  required
                />
              ))}
            </div>
            <div className="mb-3 text-gray-400 text-sm">
              {timer > 0 ? (
                <>0:0{timer} مانده تا دریافت کد مجدد</>
              ) : (
                <button
                  type="button"
                  className="text-blue-600 underline"
                  onClick={handleResendCode}
                >
                  ارسال کد مجدد
                </button>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              تایید
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterForm;
