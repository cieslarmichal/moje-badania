import { Heart } from 'lucide-react';
import { Button } from './ui/Button';

interface EmailConfirmationStepProps {
  title: string;
  description: string;
  message: string;
  buttonText: string;
  onButtonClick: () => void;
}

export default function EmailConfirmationStep({
  title,
  description,
  message,
  buttonText,
  onButtonClick,
}: EmailConfirmationStepProps) {
  return (
    <div className="text-center space-y-4">
      <div className="mx-auto h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
        <Heart className="h-6 w-6 text-teal-600" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <p className="text-gray-600">{message}</p>
      <Button
        onClick={onButtonClick}
        className="w-full bg-teal-600 hover:bg-teal-700"
      >
        {buttonText}
      </Button>
    </div>
  );
}
