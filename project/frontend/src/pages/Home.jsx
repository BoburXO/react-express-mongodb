import { Link } from 'react-router-dom';
import useAuthStore from '../context/authStore';

const Home = () => {
  const { user } = useAuthStore();

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      {/* Hero */}
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-medium rounded-full mb-6">
          React + Express + MongoDB
        </span>
        <h1 className="text-5xl font-bold text-slate-800 dark:text-white mb-5 leading-tight">
          Full stack<br />
          <span className="text-indigo-600">WEB APP</span>
        </h1>

        {user ? (
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40"
          >
            Dashboardga o'tish →
          </Link>
        ) : (
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40"
            >
              Boshlash →
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center px-7 py-3 rounded-xl font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Kirish
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
