import { useSearchParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { checkVerificationStatus } from "../../redux/features/emailverification/slice";
import LoadingSpinner from "../../components/ui/loader/spinner";
import { CheckCircle, XCircle, AlertCircle } from "react-feather";

export default function EmailVerificationSuccess() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('user_id');

  const dispatch = useAppDispatch();
  const { status, data, error } = useAppSelector(state => state.verification);

  useEffect(() => {
    if (userId) {
      dispatch(checkVerificationStatus(userId));
    }
  }, [userId, dispatch]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="text-center space-y-6 animate-fade-in">
            <LoadingSpinner className="h-12 w-12 mx-auto text-blue-500" />
            <h2 className="text-xl font-medium text-gray-700">Checking verification status...</h2>
          </div>
        );

      case 'failed':
        return (
          <div className="text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Verification Check Failed</h1>
            <p className="text-gray-600 max-w-md mx-auto">
              {error || 'Unable to verify your email status. Please try again later.'}
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <button
                onClick={() => userId && dispatch(checkVerificationStatus(userId))}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Try Again
              </button>
              <a
                href="/signin"
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Go to Login
              </a>
            </div>
          </div>
        );

      default:
        return data?.verified ? (
          <div className="text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full animate-bounce-in">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Email Verified Successfully!</h1>
            <div className="space-y-2">
              <p className="text-gray-600">
                <span className="font-medium">{data.email}</span> is now verified.
              </p>
              {data.verified_at && (
                <p className="text-sm text-gray-500">
                  Verified on {new Date(data.verified_at).toLocaleString()}
                </p>
              )}
            </div>
            <a
              href="/signin"
              className="inline-block px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg"
            >
              Continue to Dashboard
            </a>
          </div>
        ) : (
          <div className="text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
              <XCircle className="w-8 h-8 text-yellow-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Email Not Verified</h1>
            <div className="space-y-3">
              <p className="text-gray-600">
                We couldn't verify <span className="font-medium">{data?.email || 'your email'}</span>.
              </p>
              <p className="text-gray-500 text-sm max-w-md mx-auto">
                Please check your inbox for the verification email we sent you.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                onClick={() => {/* Add resend logic */}}
              >
                Resend Verification Email
              </button>
              <a
                href="/signin"
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Go to Login
              </a>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <PageMeta
        title="Driver Recruitment | Email Verification"
        description="Email Verification Status"
      />
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          {renderContent()}
        </div>
      </div>
    </>
  );
}