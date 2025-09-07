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

export const getFileIcon = (filename: string, iconSize: string = 'h-6 w-6') => {
  const extension = filename.split('.').pop()?.toLowerCase();
  const iconProps = { className: `${iconSize} flex-shrink-0` };

  switch (extension) {
    case 'pdf':
      return (
        <BsFiletypePdf
          {...iconProps}
          style={{ color: '#DC2626' }}
        />
      );
    case 'doc':
    case 'docx':
      return extension === 'docx' ? (
        <BsFiletypeDocx
          {...iconProps}
          style={{ color: '#2563EB' }}
        />
      ) : (
        <BsFiletypeDoc
          {...iconProps}
          style={{ color: '#2563EB' }}
        />
      );
    case 'xls':
    case 'xlsx':
      return extension === 'xlsx' ? (
        <BsFiletypeXlsx
          {...iconProps}
          style={{ color: '#059669' }}
        />
      ) : (
        <BsFiletypeXls
          {...iconProps}
          style={{ color: '#059669' }}
        />
      );
    case 'jpg':
    case 'jpeg':
      return (
        <BsFiletypeJpg
          {...iconProps}
          style={{ color: '#7C3AED' }}
        />
      );
    case 'png':
      return (
        <BsFiletypePng
          {...iconProps}
          style={{ color: '#7C3AED' }}
        />
      );
    case 'txt':
      return (
        <BsFiletypeTxt
          {...iconProps}
          style={{ color: '#6B7280' }}
        />
      );
    default:
      return (
        <BsFileEarmark
          {...iconProps}
          style={{ color: '#6B7280' }}
        />
      );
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
