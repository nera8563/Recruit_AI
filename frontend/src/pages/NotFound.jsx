import { Link } from "react-router-dom";
import { Button } from "../components/Button";

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
    <h1 className="text-8xl font-bold text-accent">404</h1>
    <h2 className="text-2xl font-semibold text-fg mt-4">Page not found</h2>
    <p className="text-muted mt-2 mb-8 max-w-md">
      The page you are looking for doesn't exist or has been moved.
    </p>
    <Button
      asChild
      className="!bg-brand !text-on-brand hover:!bg-brand/80 !rounded-full !font-bold px-8 min-h-10"
    >
      <Link to="/">Go to Home</Link>
    </Button>
  </div>
);

export default NotFound;