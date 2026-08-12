import { TBL_ICON_URL } from '../../data/trustBankData'

const TypingIndicator = () => (
  <div className="chatbot__message chatbot__message--bot">
    <div className="chatbot__message-avatar">
      <img src={TBL_ICON_URL} alt="Trust Bank" />
    </div>
    <div className="chatbot__bubble chatbot__typing">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
)

export default TypingIndicator