import { Link } from "react-router-dom";
import Logo from "../Logo";

const AdminNavbar = () => {
  return (
    <div className="flex items-center justify-between px-6 md:px-10 h-16 border-b border-gray-700">
      <Link to="/">
        <Logo />
      </Link>
      <span className="text-sm text-gray-400">Admin panel</span>
    </div>
  );
};

export default AdminNavbar;
