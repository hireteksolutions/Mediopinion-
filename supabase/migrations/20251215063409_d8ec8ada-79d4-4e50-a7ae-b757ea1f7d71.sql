-- Create storage bucket for medical records
INSERT INTO storage.buckets (id, name, public)
VALUES ('medical-records', 'medical-records', false);

-- Policy: Patients can upload their own medical records
CREATE POLICY "Patients can upload their own records"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'medical-records' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Patients can view their own medical records
CREATE POLICY "Patients can view their own records"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'medical-records' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Patients can delete their own medical records
CREATE POLICY "Patients can delete their own records"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'medical-records' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Doctors can view their patients' medical records
CREATE POLICY "Doctors can view patient records"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'medical-records' 
  AND public.has_role(auth.uid(), 'doctor')
);

-- Policy: Admins can manage all medical records
CREATE POLICY "Admins can manage all records"
ON storage.objects
FOR ALL
USING (
  bucket_id = 'medical-records' 
  AND public.has_role(auth.uid(), 'admin')
);