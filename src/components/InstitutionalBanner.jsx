import bannerUpt from '../assets/banner-upt.svg'

export default function InstitutionalBanner({ className = '' }) {
  return (
    <div className={`border-b-2 border-slate-300 pb-3 ${className}`}>
      <img
        src={bannerUpt}
        alt="República Bolivariana de Venezuela · Ministerio del Poder Popular para la Educación Universitaria · Universidad Politécnica Territorial de Valencia · Departamento de Almacén"
        className="mx-auto w-full max-w-[900px]"
      />
    </div>
  )
}
