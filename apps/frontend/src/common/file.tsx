import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import {
  BsFiletypePdf,
  BsFiletypeDocx,
  BsFiletypeDoc,
  BsFiletypeJpg,
  BsFiletypePng,
  BsFiletypeXlsx,
  BsFiletypeXls,
  BsFiletypeTxt,
  BsFileEarmark,
} from 'react-icons/bs';

export const formatFileSize = (bytes: string | number): string => {
  const sizeInBytes = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;

  if (isNaN(sizeInBytes) || sizeInBytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(sizeInBytes) / Math.log(k));

  return parseFloat((sizeInBytes / Math.pow(k, i)).toFixed(1)) + ' ' + units[i];
};

export const generateFriendlyFilename = (recordName: string, examinedAt: string, originalFilename?: string): string => {
  const formattedDate = format(new Date(examinedAt), 'dd-MM-yyyy', { locale: pl });
  const cleanRecordName = recordName.replace(/\s+/g, '_');
  const originalExtension = originalFilename?.split('.').pop() || 'pdf';
  return `${cleanRecordName}_${formattedDate}.${originalExtension}`;
};

export const getFileIcon = (filename: string, iconSize: string = 'h-5 w-5') => {
  const extension = filename.split('.').pop()?.toLowerCase();
  const iconProps = { className: `${iconSize} flex-shrink-0 text-gray-600` };

  switch (extension) {
    case 'pdf':
      return <BsFiletypePdf {...iconProps} />;
    case 'doc':
    case 'docx':
      return extension === 'docx' ? <BsFiletypeDocx {...iconProps} /> : <BsFiletypeDoc {...iconProps} />;
    case 'xls':
    case 'xlsx':
      return extension === 'xlsx' ? <BsFiletypeXlsx {...iconProps} /> : <BsFiletypeXls {...iconProps} />;
    case 'jpg':
    case 'jpeg':
      return <BsFiletypeJpg {...iconProps} />;
    case 'png':
      return <BsFiletypePng {...iconProps} />;
    case 'txt':
      return <BsFiletypeTxt {...iconProps} />;
    default:
      return <BsFileEarmark {...iconProps} />;
  }
};

export const getFileExtension = (filename: string): string => {
  return filename.split('.').pop()?.toLowerCase() || '';
};

export const isImageFile = (filename: string): boolean => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
  const extension = getFileExtension(filename);
  return imageExtensions.includes(extension);
};

export const isDocumentFile = (filename: string): boolean => {
  const documentExtensions = ['pdf', 'doc', 'docx', 'txt', 'rtf'];
  const extension = getFileExtension(filename);
  return documentExtensions.includes(extension);
};

export const isSpreadsheetFile = (filename: string): boolean => {
  const spreadsheetExtensions = ['xls', 'xlsx', 'csv'];
  const extension = getFileExtension(filename);
  return spreadsheetExtensions.includes(extension);
};
