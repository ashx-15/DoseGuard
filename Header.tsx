import React from "react";

export interface HeaderProps {
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  onGoHome: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onGoHome,
  onLogout,
}) => {
  return (
    <header className="bg-blue-600 text-white flex justify-between items-center px-6 py-3 shadow-md">
      <div
        className="font-bold text-xl cursor-pointer"
        onClick={onGoHome}
      >
        DoseGuard
      </div>

      <nav className="flex gap-4">
        {["dashboard", "status", "alerts", "voice", "settings"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`capitalize ${
              activeTab === tab
                ? "border-b-2 border-white font-semibold"
                : "opacity-75 hover:opacity-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      <button
        onClick={onLogout}
        className="bg-white text-blue-600 font-semibold px-3 py-1 rounded hover:bg-gray-100"
      >
        Logout
      </button>
    </header>
  );
};
