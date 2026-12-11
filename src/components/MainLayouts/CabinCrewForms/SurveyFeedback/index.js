import { CalendarOutlined, LineChartOutlined } from '@ant-design/icons';
import { Tabs } from 'antd';
import { FeedbackMonthlyReport } from './FeedbackMonthlyReport';
import { SurveyFeedbackReport } from './SurveyFeedbackReport';
import { useSelector } from 'react-redux';

let TabsKeys = [
    {
        title: 'Survey Report',
        key: 'survey',
        icon: <LineChartOutlined />,
        children: <SurveyFeedbackReport />
    },
    {
        title: 'Feedback Monthly Average',
        key: 'monthly',
        icon: <CalendarOutlined />,
        children: <FeedbackMonthlyReport />
    }
]

export const SurveyFeedback = () => {

    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

    return (
        <>
            <div className="wrapper dashboard-bg">
                {
                    partnerdetails?.partnerid == "AEROMYAN20260112829D" ?
                        <div>
                            <Tabs
                                className='survey-feedback-tabs'
                                defaultActiveKey="survey"
                                items={TabsKeys.map((item, i) => {
                                    return {
                                        key: item.key,
                                        label: item.title,
                                        children: item.children,
                                        icon: item.icon,
                                    };
                                })}
                            />
                        </div>
                        :
                        <SurveyFeedbackReport />
                }
            </div>
        </>
    )
}

