import { Route, Routes } from "react-router";
import App from "../App";
import Hello from "../Hello";

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/hello" element={<Hello />} />
    </Routes>
  );
};

export default AppRouter;
