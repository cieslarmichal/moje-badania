import NewPasswordForm from '../components/NewPasswordForm';

export default function NewPasswordPage() {
  return (
    <div className="flex justify-between min-h-screen bg-gray-100">
      <div className="flex flex-col items-center w-full md:w-1/2 mt-25">
        <div className="w-full max-w-md">
          <div className="rounded-xl border py-7 px-12 bg-white shadow-lg">
            <NewPasswordForm />
          </div>
        </div>
      </div>
      <div className="hidden md:block md:w-1/2 h-full">
        <img
          src="https://lavora.site/produkcja/ccdskills/wp-content/uploads/2025/02/img_3.jpg"
          alt="dołącz do nas"
          className="object-cover w-full h-full"
        />
      </div>
    </div>
  );
}
