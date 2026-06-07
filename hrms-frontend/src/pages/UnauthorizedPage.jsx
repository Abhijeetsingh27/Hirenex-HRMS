import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import AppIcon from '../components/icons/AppIcon';
import { colors } from '../theme/colors';

const UnauthorizedPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: colors.white, color: colors.text }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="mb-6 flex justify-center">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: colors.slate }}>
            <AppIcon name="sessions" size={36} color={colors.navy} />
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>Access Denied</h1>
        <p className="mb-8" style={{ color: colors.textMuted }}>You don't have permission to view this page.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-8 py-3 rounded-xl font-semibold transition-all"
          style={{ background: colors.slate, color: colors.white, border: 'none', cursor: 'pointer' }}
        >
          Go Back
        </button>
      </motion.div>
    </div>
  );
};

export default UnauthorizedPage;
