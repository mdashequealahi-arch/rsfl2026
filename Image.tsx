import React from 'react';
import { useState, ImgHTMLAttributes } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: any;
  fallbackIcon?: React.ReactNode;
}

export default function Image({ src, alt, className = '', fallbackIcon, ...props }: ImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const objectFitClass = className.includes('object-contain') ? 'object-contain' : 
                         className.includes('object-scale-down') ? 'object-scale-down' : 
                         'object-cover'; // Default to cover if not specified

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center z-0"></div>
      )}
      {hasError ? (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center text-gray-400 z-0">
          {fallbackIcon || <ImageIcon className="w-1/2 h-1/2 opacity-30" />}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full transition-opacity duration-500 ease-in-out relative z-10 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${objectFitClass}`}
          {...props}
        />
      )}
    </div>
  );
}
