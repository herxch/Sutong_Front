import { Fragment } from "react";
import { useParams, Navigate } from "react-router-dom";
import Navbar from "../layouts/Navbar";
import Footer from "../layouts/Footer";
import Flipbook from "../layouts/Brochure/Flipbook";
import BrochureGate, { SignedInAs } from "../layouts/Brochure/BrochureGate";
import { getBrochure } from "../config/brochures";
import usePageTop from "../hooks/usePageTop";
import useBrochureAccess from "../hooks/useBrochureAccess";

const BrochurePage = () => {
  const { id } = useParams();
  usePageTop();
  const access = useBrochureAccess();

  const brochure = getBrochure(id);
  if (!brochure) return <Navigate to="/catalog" replace />;

  return (
    <Fragment>
      <Navbar styleType="whitebg" visibility="show" />
      {access.status === "ready" ? (
        <>
          <Flipbook brochure={brochure} asset={access.asset} />
          <SignedInAs email={access.email} onSignOut={access.signOut} />
        </>
      ) : (
        <BrochureGate brochure={brochure} access={access} />
      )}
      <Footer />
    </Fragment>
  );
};

export default BrochurePage;
