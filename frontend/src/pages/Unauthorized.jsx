import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { btnPrimary } from "../components/ui";

const Unauthorized = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
    <h1 className="text-8xl font-bold text-accent">403</h1>
    <h2 className="text-2xl font-semibold text-fg mt-4">Access denied</h2>
    <p className="text-muted mt-2 mb-8 max-w-md">
      Your account type does not have permission to open this page.
    </p>
    <Button asChild className={btnPrimary}>
      <Link to="/">Go to my dashboard</Link>
    </Button>
  </div>
);

export default Unauthorized;
