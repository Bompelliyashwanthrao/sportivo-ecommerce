import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const CategoryCard = ({ title, subtitle, image, to, badge }) => {
  return (
    <Link
      to={to}
      className="group relative block bg-[#242424] overflow-hidden border border-white/10 hover:border-[#C6F432]/70 transition-all duration-300"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#181818]">
        <img
          src={image}
          alt={title}
          onError={(e) => {
            e.currentTarget.src = '/images/fallback-sport.svg';
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/45 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 flex items-end justify-between gap-3">
        <div>
          {badge && (
            <span className="inline-block bg-[#C6F432] text-[#101010] text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 mb-2">
              {badge}
            </span>
          )}
          <h3 className="font-heading text-2xl sm:text-3xl font-extrabold uppercase text-white group-hover:text-[#C6F432] transition-colors">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-sm text-neutral-300 mt-1 line-clamp-2">{subtitle}</p>
          )}
        </div>
        <span className="shrink-0 w-10 h-10 bg-white/10 backdrop-blur-sm text-white group-hover:bg-[#C6F432] group-hover:text-[#101010] flex items-center justify-center transition-colors">
          <ArrowUpRight className="w-5 h-5" />
        </span>
      </div>
    </Link>
  );
};

export default CategoryCard;
