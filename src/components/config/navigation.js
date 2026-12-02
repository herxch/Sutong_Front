import REDIRECTS from "./redirects.json";

// Single source of truth for site navigation.
// Navbar filters out `hideInNavbar`; Footer filters out `hideInFooter`.
// `footerName` overrides `name` when rendered inside the footer.
const TIRE_REGISTRATION = REDIRECTS.find(
  (r) => r.route === "/tire-registration"
).to;

export const NAV_LINKS = [
  { name: "About", to: "/about" },
  { name: "Catalog", to: "/catalog" },
  { name: "Careers", to: "/careers" },
  { name: "News", to: "/news" },
  {
    name: "Tire Registration",
    href: TIRE_REGISTRATION,
    hideInNavbar: true,
  },
  { name: "Warranty", to: "/warranty" },
  { name: "Contact", footerName: "Contact Us", to: "/contact" },
];
