document.addEventListener('DOMContentLoaded', function () {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email(reply_email = false, email_body = {}) {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.setProperty('display', 'none', 'important');
  document.querySelector('#compose-view').style.setProperty('display', 'block', 'important');
  document.querySelector('#email-view').style.setProperty('display', 'none', 'important');

  if (reply_email === true) {
    const msj = `On ${email_body.timestamp} ${email_body.sender} wrote:`
    document.querySelector('#compose-recipients').value = email_body.sender;
    document.querySelector('#compose-subject').value = (email_body.subject.startsWith("Re:") ? email_body.subject : `Re: ${email_body.subject}`);
    document.querySelector('#compose-body').value = `${msj}\n${email_body.body}`;
  } else {
    // Clear out composition fields
    document.querySelector('#compose-recipients').value = '';
    document.querySelector('#compose-subject').value = '';
    document.querySelector('#compose-body').value = '';
  }

  // event for form
  document.querySelector('#compose-form').onsubmit = () => {
    // get all values 
    const recipients = document.querySelector('#compose-recipients').value;
    const subject = document.querySelector('#compose-subject').value;
    const body = document.querySelector('#compose-body').value;

    // making call to api to send email
    fetch('/emails', {
      method: 'POST',
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
      })
    })
      .then(response => response.json())
      .then(result => {
        // Print result
        console.log(result);
        // load sent mailbox
        load_mailbox('sent');
      })

    // prevent default form submission
    return false;
  }

}

function load_mailbox(mailbox) {
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'none';
  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  if (mailbox === "inbox") {
    // Load inbox emails
    fetch('/emails/inbox')
      .then(response => response.json())
      .then(emails => {
        fillViews(emails);
      })
  }

  else if (mailbox === "sent") {

    // Load sent emails
    fetch('/emails/sent')
      .then(response => response.json())
      .then(emails => {
        fillViews(emails);
      })
  }

  else if (mailbox === "archive") {

    // load archived emails
    fetch('/emails/archive')
      .then(response => response.json())
      .then(emails => {
        fillViews(emails);
      })
  }

}

function fillViews(emails) {
  if (emails.length === 0) {
    document.querySelector('#emails-view').innerHTML = '<p>No emails to show.</p>';
    return;
  }

  emails.forEach(element => {
    const div = document.createElement('div');
    div.style.color = "black";
    // ading class to aply css more easy
    div.className = "email-item";
    if (element.read === true) {
      div.style.backgroundColor = "grey";
    } else {
      div.style.backgroundColor = "white";
    }

    div.id = `email-${element.id}`;
    div.innerHTML = `<p class="email-info">
      <span>From: ${element.sender}</span>
      <span>Subject: ${element.subject}</span>
      <span>Date: ${element.timestamp}</span>
      </p>`;

    document.querySelector('#emails-view').appendChild(div);

    // event listeners for each email
    div.addEventListener('click', () => {
      // hide other views
      document.querySelector('#email-view').innerHTML = '';
      document.querySelector('#emails-view').style.setProperty('display', 'none', 'important');
      document.querySelector('#compose-view').style.setProperty('display', 'none', 'important');

      // fetch email details
      fetch(`/emails/${element.id}`)
        .then(response => response.json())
        .then(email => {
          let button = '';
          let reply_button = '';
          // display email details

          // check user for the sent view of emails
          if (email.sender !== document.querySelector('#user-email').value.trim()) {
            if (!email.archived) {
              button = `<button id="archive-button" class="btn btn-sm btn-primary">Archive</button>`
            } else {
              button = `<button id="unarchive-button" class="btn btn-sm btn-primary">Unarchive</button>`
            }
            reply_button = `<button id="reply-button" class="btn btn-sm btn-primary">Reply</button>`
          }

          document.querySelector('#email-view').innerHTML = `
            <div class="email-det"> 
            <p>From: ${email.sender}</p>
            <p>To: ${email.recipients}</p>
            <p>Date: ${email.timestamp}</p>
            <p>Subject: ${email.subject}</p>
            <hr>
            <p>${email.body}</p>
            ${button}
            ${reply_button}
            </div>`;

          let archiveBTn = document.querySelector("#archive-button");
          let unarchiveBtn = document.querySelector("#unarchive-button")
          let reply_btn = document.querySelector("#reply-button");
          let archive = true;

          if (reply_button !== null) {
            reply_btn.addEventListener("click", () => {
              compose_email(reply_email = true, email_body = email);
            })
          }

          // update archive status
          if (archiveBTn !== null) {
            archiveEv(archiveBTn, archive, element.id)
          }
          else if (unarchiveBtn !== null) {
            archive = false;
            archiveEv(unarchiveBtn, archive, element.id)
          }
        });

      // update email as read
      fetch(`/emails/${element.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          read: true
        })
      });
      document.querySelector('#email-view').style.display = 'block';
    });
  });

  document.querySelector('#emails-view').appendChild(ul);
}


function archiveEv(archiveBTn, archive, id_element) {
  archiveBTn.addEventListener("click", () => {
    fetch(`emails/${id_element}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          archived: archive
        })
      }
    )
      .then(() => {
        load_mailbox("inbox")
      })

  })
}
