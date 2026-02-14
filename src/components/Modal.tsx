type ModalProps = {
  title: string;
  message: string;
  onClose: () => void;
};

export default function Modal({ title, message, onClose }: ModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-berry/35 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-glow">
        <h3 className="text-2xl font-black text-berry">{title}</h3>
        <p className="mt-2 text-berry/80">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-blush py-2 font-bold text-white"
        >
          OK 😄
        </button>
      </div>
    </div>
  );
}
