import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import { site } from "../config/site";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="px-6 md:px-16 lg:px-36 mt-40 w-full text-gray-300">
      <div className="flex flex-col md:flex-row justify-between w-full gap-10 border-b border-gray-700 pb-14">
        <div className="md:max-w-96">
          <Logo />
          <p className="mt-6 text-sm leading-relaxed">{site.description}</p>
          <div className="flex items-center gap-2 mt-4">
            <img
              src={assets.googlePlay}
              alt="Get it on Google Play"
              className="h-9 w-auto"
            />
            <img
              src={assets.appStore}
              alt="Download on the App Store"
              className="h-9 w-auto"
            />
          </div>
        </div>
        <div className="flex-1 flex items-start md:justify-end gap-20 md:gap-40">
          <div>
            <h2 className="font-semibold text-white mb-5">Company</h2>
            <ul className="text-sm space-y-2">
              <li>
                <Link to="/" className="hover:text-primary transition">
                  Home
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition">
                  About us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition">
                  Contact us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary transition">
                  Privacy policy
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-semibold text-white mb-5">Get in touch</h2>
            <div className="text-sm space-y-2">
              <p>
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="hover:text-primary transition"
                >
                  {site.phone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${site.email}`}
                  className="hover:text-primary transition"
                >
                  {site.email}
                </a>
              </p>
              <p>{site.location}</p>
            </div>
          </div>
        </div>
      </div>
      <p className="pt-4 text-center text-sm pb-5">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
