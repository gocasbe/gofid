import React from 'react';
import { colors } from '@/utils/colors';
interface LoaderProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({
  message = 'Chargement des informations...',
  size = 'md',
  className = '',
}) => {
  // // Tailles configurables
  // const sizeClasses = {
  //   sm: 'w-12 h-12 border-3',
  //   md: 'w-16 h-16 border-4',
  //   lg: 'w-20 h-20 border-[5px]',
  // };

  // // Couleurs configurables
  // const colorClasses = {
  //   blue: {
  //     primary: 'border-blue-500',
  //     secondary: 'border-blue-300',
  //     text: 'text-blue-500',
  //   },
  //   indigo: {
  //     primary: 'border-indigo-500',
  //     secondary: 'border-indigo-300',
  //     text: 'text-indigo-500',
  //   },
  //   purple: {
  //     primary: 'border-purple-500',
  //     secondary: 'border-purple-300',
  //     text: 'text-purple-500',
  //   },
  //   pink: {
  //     primary: 'border-pink-500',
  //     secondary: 'border-pink-300',
  //     text: 'text-pink-500',
  //   },
  // };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-[2px]">
        <div className="bg-white bg-opacity-50 rounded-xl p-8 shadow-xl flex flex-col items-center border border-gray-100">
          <div className="relative w-20 h-20">
            <div className={`w-full h-full absolute border-4 border-[${colors.orange}] border-t-transparent rounded-full animate-spin`}></div>
            <div className={`w-full h-full absolute border-4 border-transparent border-t-[${colors.orange}] rounded-full animate-spin animation-delay-200`}></div>
          </div>
          <p className={`mt-6 md:min-w-64 text-center text-lg font-semibold text-gray-800 bg-gradient-to-r from-[${colors.lightGray}] to-[${colors.orange}] bg-clip-text text-transparent`}>
            {message ? message : 'Chargement des informations...'}
          </p>
        </div>
      </div>
  );
};

export default Loader;