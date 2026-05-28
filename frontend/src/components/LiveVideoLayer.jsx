export default function LiveVideoLayer({ streamUrl }) {
  return (
    <div className="absolute inset-0">
      <video
        className="h-full w-full object-cover"
        src={streamUrl}
        controls={false}
        autoPlay
        muted
        loop
        playsInline
      />
    </div>
  );
}
