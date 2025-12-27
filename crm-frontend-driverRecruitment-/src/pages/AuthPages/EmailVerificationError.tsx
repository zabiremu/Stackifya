
import PageMeta from "../../components/common/PageMeta";




export default function EmailVerificationError() {




  return (
    <>
      <PageMeta
        title="Driver Recruitment | Email Verification"
        description="Email Verification"
      />
         <div className="container">
          <h1>🎉Not Email Verified!</h1>
          <p>Your email has been successfully verified.</p>
          <a href="/login">Proceed to Login</a>
        </div>
    </>
  );
}
