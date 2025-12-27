

const DriverCheckTermAndCondition = () => {
  return (
    <div className="driver-check-terms">
      <h1 className="text-xl font-bold my-6">Important information about giving consent to access your information in Driver Check</h1>
      
      <section>
        <h2 className="text-lg font-semibold mt-8 mb-4">About Driver Check</h2>
        <p>
          Driver Check is a safe and secure website set up by Waka Kotahi. It lets companies make sure they only have appropriately-licensed drivers driving their company vehicles.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold mt-8 mb-4">Information that can be released through Driver Check</h2>
        <p>
          Driver Check lets the company or service provider you work for (usually a nominated staff member) see the:
        </p>
        <ul>
          <li>licence classes you hold (eg a class 4 licence to drive heavy trucks)</li>
          <li>licence endorsements you hold (eg a D endorsement to carry dangerous goods)</li>
          <li>conditions on your licence (eg if you have to wear glasses or contact lenses while driving)</li>
          <li>status of your licence (eg current, expired, limited, suspended, disqualified, revoked or reinstated).</li>
        </ul>
        <p>
          If you're added to the driver list for this company, Waka Kotahi will automatically let them know if any of the above information about your driver licence changes.
        </p>
        <p>
          The company can only access Driver Check if they've agreed to the Waka Kotahi terms and conditions. Those terms and conditions include meeting the requirements in the Privacy Act 2020. If the company doesn't meet the terms and conditions, they could have their Driver Check access removed.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold mt-8 mb-4">Getting your consent</h2>
        <p>
          To get your information from Driver Check the company must:
        </p>
      <ul className="space-y-2 list-disc pl-5 text-gray-700 mt-4">
    <li>Have your written consent before they access your license record</li>
    <li>Keep a copy of that written consent</li>
    <li>Give you a copy of that written consent if you ask for it</li>
    <li>Give a copy of that written consent to Waka Kotahi if we ask for it for auditing purposes</li>
    <li>Have your permission before releasing any information gathered through Driver Check to any third party</li>
    </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold mt-8 mb-4">Withdrawing your consent</h2>
        <p>
          By signing this form, you'll be agreeing to the information listed above being released to the company or person you name.
        </p>
        <p>
          You may, at any time, withdraw your consent for a company to access your driver licence information through Driver Check.
        </p>
        <p>
          To withdraw your consent:
        </p>
        <ul>
          <li>you must tell the company you want to be removed from their Driver Check list (it's best to do it in writing).</li>
          <li>you can also contact driver.check@nzta.govt.nz and tell Waka Kotahi that you'd like to be removed from the company's Driver Check access.</li>
        </ul>
        <p>
          Please be aware that Waka Kotahi will contact the company and let them know that you've asked to withdraw your consent.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold mt-8 mb-4">Your privacy</h2>
        <p>
          The company using the Driver Check service must meet the requirements in the Privacy Act 2020. In particular, they must follow the information privacy principles set out under section 22. If you have any questions or concerns about your privacy, contact the company using the Driver Check service or find more information on the Privacy Commissioner's website at <a href="https://www.privacy.org.nz" target="_blank" rel="noopener noreferrer">www.privacy.org.nz</a>.
        </p>
        <p>
          Waka Kotahi is also required by law to keep certain personal information from the Driver Licence Register available on inquiry to members of the public under section 199 of the Land Transport Act 1998.
        </p>
        <p>
          If you have any questions about the information Waka Kotahi holds about you, please email <a href="mailto:info@nzta.govt.nz">info@nzta.govt.nz</a>.
        </p>
      </section>
    </div>
  );
};

export default DriverCheckTermAndCondition;