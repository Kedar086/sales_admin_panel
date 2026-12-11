import moment from 'moment-timezone';
export const validatePDFFile = ((UploadingFile) => {
    var allowedTypes = ['application/pdf']
    if (!allowedTypes.includes(UploadingFile.type)) {
        return 'Only PDF format allowed'
    }
    return true
})


export const validateImage = ((UploadingFile) => {
    var allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif']
    if (!allowedTypes.includes(UploadingFile.type)) {
        return 'Only JPG,PNG,JPEG format allowed'
    }
    return true
})


export const validateAdvertiseFile = ((FileType, UploadingFile) => {
    if (FileType === '') {
        return 'Firstly choose Advertise Type then Re-upload the file'
    }
    var allowedTypes = []
    if (FileType === 'Carousel') {
        allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    }
    if (FileType === 'Banner') {
        allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'application/pdf'];
    }
    else if (FileType === 'Interstitial' || FileType === 'any') {
        allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'video/mp4','application/pdf'];
    }
    else if (FileType === 'Pre-roll') {
        allowedTypes = ['video/mp4'];
    }
    if (!allowedTypes.includes(UploadingFile?.type)) {
        if (FileType === 'Banner' || FileType === 'Carousel') {
            return 'Only JPG , JPEG , PNG , GIF formats allowed'
        }
        else if (FileType === 'Pre-roll') {
            return 'Only MP4 format allowed'
        }
        else {
            return 'Only JPG , JPEG , PNG , GIF & MP4 these type of formats allowed'
        }
    }
    return true
})


export const validateEmail = (values) => {
    const errors = {}

    if (!values.email) {
        errors.email = 'Required'
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)) {
        errors.email = 'Invalid email address'
    }
    return errors
}


export const convertTimeZone = (TimeRanges, TimezoneFormat = "IST") => {
    // Normalize IST to Asia/Kolkata
    const targetZone = TimezoneFormat.toUpperCase() === "IST" ? "Asia/Kolkata" : "UTC";

    // List of accepted input formats
    const possibleFormats = [
        "DD:MM:YYYYTHH:mm:ss",
        "YYYY:MM:DD HH:mm",
        "YYYY-MM-DDTHH:mm:ss",
        "YYYY-MM-DD HH:mm:ss",
        moment.ISO_8601
    ];

    const parsedTime = moment.tz(TimeRanges, possibleFormats, true, targetZone);
    // if (!parsedTime.isValid()) {
    //     throw new Error("Invalid time format provided");
    // }

    return parsedTime.format("DD-MM-YYYY HH:mm"); // returns in ISO format in desired timezone
};


export const sanitizedFile = (e)=>{
    let file = e.file;

    // 1️⃣ Extract file name + extension
    const originalName = file.name;
    const ext = originalName.substring(originalName.lastIndexOf("."));
    const baseName = originalName.substring(0, originalName.lastIndexOf("."));

    // 2️⃣ Sanitize filename:
    // - remove special chars
    // - replace spaces with _
    const sanitizedBase = baseName
      .replace(/[^a-zA-Z0-9 _-]/g, "")   // remove special chars
      .replace(/\s+/g, "_");             // spaces → _

    // 3️⃣ Create final sanitized filename
    const sanitizedName = sanitizedBase + ext;

    // 4️⃣ Replace file.name safely using File constructor
    const sanitizedFile = new File([file], sanitizedName, { type: file.type });

    console.log("Original:", originalName);
    console.log("Sanitized:", sanitizedName);
    console.log("Sanitized:", sanitizedFile);
    return sanitizedFile
}