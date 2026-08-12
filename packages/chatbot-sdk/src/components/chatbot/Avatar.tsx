const Avatar = ({
  src,
  alt,
  className = '',
}: {
  src?: string
  alt: string
  className?: string
}) => {
  if (src) return <img src={src} alt={alt} className={className} />
  return <span className={`${className} chatbot__avatar-fallback`}>{alt.charAt(0).toUpperCase()}</span>
}

export default Avatar