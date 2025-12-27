import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="Sign in — Drive Recruitment"
        description="Log in to Drive Recruitment to manage candidates, clients, job posts, and onboarding."
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
