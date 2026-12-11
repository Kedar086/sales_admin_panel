import moment from 'moment';


export const ConvertDateTime = ((getRange,format)=>{
    const momentDate = moment(getRange);
    const formattedDate = momentDate.format(format);
return formattedDate;
    // console.log(formattedDate);
})
