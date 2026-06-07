import { motion } from 'framer-motion';
import AppIcon from '../icons/AppIcon';
import { colors } from '../../theme/colors';

const StatCard = ({ icon, iconName, label, value, sub, grad, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -4 }}
    className="glass rounded-2xl p-6 relative overflow-hidden group"
  >
    <div className="relative z-10">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 shadow-sm"
        style={{ background: colors.navy }}
      >
        {iconName ? <AppIcon name={iconName} size={22} color={colors.white} /> : icon}
      </div>
      <div className="text-4xl font-black mb-1" style={{ fontFamily: "'Playfair Display', serif", color: colors.text }}>
        {value}
      </div>
      <div className="font-semibold text-base" style={{ color: colors.text }}>{label}</div>
      {sub && <div className="text-sm mt-1" style={{ color: colors.textMuted }}>{sub}</div>}
    </div>
  </motion.div>
);

export default StatCard;
