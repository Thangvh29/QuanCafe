import "./App.css";
import LoginRegister from "./pages/auth/LoginRegister"; // Đảm bảo đường dẫn đúng

function App() {
  return (
    <div className="container mx-auto p-4 min-h-[calc(100vh-64px)] flex items-center justify-center">
      <LoginRegister />
    </div>
  );
}

export default App;
