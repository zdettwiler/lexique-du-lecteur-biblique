export default function Title({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`px-5 ${compact ? 'py-2' : 'pt-4 pb-6 sm:pt-8'}`}>
      <h1
        className={`font-serif uppercase tracking-widest text-center ${
          compact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-6xl mb-3'
        }`}
      >
        Lexique du lecteur biblique
      </h1>
      {!compact && (
        <p className="font-serif text-lg sm:text-xl italic text-center">
          Lexique verset par verset pour le lecteur de la Bible dans ses langues
          originales.
        </p>
      )}
    </div>
  )
}
