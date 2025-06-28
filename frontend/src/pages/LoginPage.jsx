import React, { useState } from "react";
import { Link } from "react-router-dom";

const LoginForm = () => {
  const [step, setStep] = useState(1);
  const [input, setInput] = useState("");
  const [code, setCode] = useState(["", "", "", "", ""]);
  const [timer, setTimer] = useState(8);

  const handleChange = (e) => {
    setInput(e.target.value);
  };

  const handleLogin = (e) => {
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
      document.getElementById(`login-code-${idx + 1}`).focus();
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
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center mb-6 text-white bg-blue-600 rounded-lg py-2">
          ورود در وکیل تو
        </h2>

        {step === 1 && (
          <form onSubmit={handleLogin}>
            <input
              type="text"
              name="user"
              placeholder="شماره تلفن خود را وارد کنید مثلا: ...0912"
              className="w-full p-3 rounded-lg border mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-right"
              value={input}
              onChange={handleChange}
              required
            />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition mb-4"
            >
              ادامه
            </button>
            <div className=" text-center font-bold">
              هنوز اکانت نداری؟{" "}
              <Link to="/register" className="text-blue-600">
                ثبت نام کنید
              </Link>
            </div>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={handleVerifyCode}
            className="flex flex-col items-center"
          >
            <p className="mb-6 text-center text-gray-700">
              برای ورود به حساب خود لطفا کد پیامک یا ایمیل شده را وارد کنید
            </p>
            <div className="flex gap-3 mb-5">
              {code.map((digit, idx) => (
                <input
                  key={idx}
                  id={`login-code-${idx}`}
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

export default LoginForm;
