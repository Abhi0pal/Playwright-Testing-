import { test } from '@playwright/test';

import positiveData from './positive.json';
import negativeData from './negative.json';

//
// LOGIN
//


test.setTimeout(
  60000
);
async function login(page: any) {
  await page.goto('http://localhost:3000/en');

  await page
    .getByRole('button', {
      name: 'Login',
    })
    .click();

  await page
    .getByRole('link', {
      name: 'Applicant',
    })
    .click();

  await page
    .getByRole('textbox', {
      name: 'Username or Email',
    })
    .fill('investor@example.com');

  await page
    .getByRole('textbox', {
      name: 'Password',
    })
    .fill('investor@123');

  await page
    .getByRole('button', {
      name: 'Log In',
    })
    .click();

  await page.waitForLoadState('networkidle');

  //
  // OPEN SERVICE
  //
  await page
    .locator('span')
    .filter({
      hasText: 'Apply Services',
    })
    .first()
    .click();

  await page
    .getByRole('link', {
      name: 'Tree Cutting / Tree Trimming',
    })
    .click();

  await page
    .locator('div')
    .filter({
      hasText: /^Tree Trimming$/,
    })
    .click();
}

//
// FILL FORM
//
async function fillForm(page: any, data: any) {
  //
  // BASIC DETAILS
  //
  await page
    .getByRole('textbox', {
      name: 'Enter Full Name',
    })
    .fill(data.fullName);

  await page
    .getByRole('textbox', {
      name: 'dummy@dummy.com',
    })
    .fill(data.email);

  await page
    .getByRole('textbox', {
      name: '9876543210',
    })
    .fill(data.mobile);

  await page
    .getByRole('textbox', {
      name: 'Enter house number and street',
    })
    .fill(data.address1);

  await page
    .getByRole('textbox', {
      name: 'Enter area, locality, or',
    })
    .fill(data.address2);

  await page
    .getByRole('textbox', {
      name: 'Enter The Area Pincode',
    })
    .fill(data.pincode);

  //
  // ZONE
  //
  await page
    .getByRole('button', {
      name: 'Select Zone/Division',
    })
    .click();

  await page
    .getByRole('option', {
      name: 'CIDCO',
    })
    .click();

  await page
    .getByRole('textbox', {
      name: 'Enter area pincode',
    })
    .fill(data.areaPincode);

  //
  // RADIO
  //
  await page
    .getByRole('radio', {
      name: 'Affecting Construction',
    })
    .check();

  //
  // TREE DETAILS
  //
  await page
    .getByRole('textbox', {
      name: 'Mango Tree',
    })
    .fill(data.treeType);

  if (data.treeCount !== '') {
    await page
      .getByRole('spinbutton', {
        name: 'Tree Counts',
      })
      .fill(data.treeCount);
  }

  await page.locator('td:nth-child(3) > div').click();

  await page
    .getByRole('textbox', {
      name: 'Reason for cutting',
    })
    .fill(data.reason);

  //
  // NEXT
  //
  await page
    .getByRole('button', {
      name: 'Next',
    })
    .click();

  await page.waitForTimeout(1500);

  //
  // LOCATION
  //
  await page
    .getByRole('textbox', {
      name: '🗺️ Enter Tree Location',
    })
    .fill(data.treeLocation);

  if (data.latitude !== '') {
    await page
      .getByRole('spinbutton', {
        name: 'Enter the exact latitude',
      })
      .fill(data.latitude);
  }

  if (data.longitude !== '') {
    await page
      .getByRole('spinbutton', {
        name: 'Enter the exact longitude',
      })
      .fill(data.longitude);
  }

  //
  // FILE UPLOADS
  //
  const uploads = page.locator(
    'input[type="file"]'
  );

  const count =
    await uploads.count();

  for (let i = 0; i < count; i++) {
    await uploads
      .nth(i)
      .setInputFiles(
        data.documentPath
      );
  }

  //
  // NEXT
  //
  await page
    .getByRole('button', {
      name: 'Next',
    })
    .click();

  await page.waitForTimeout(1500);

  //
  // DECLARATION
  //
  if (data.declaration) {
    await page
      .getByRole('checkbox', {
        name: 'I confirm that the',
      })
      .check();
  }
}

//
// DOCUMENTS + FINAL
//
async function submitDocuments(
  page: any,
  data: any
) {
  //
  // SAVE TO DOCUMENTS
  //
  await page
    .getByRole('button', {
      name:
        'Save & Continue to Documents',
    })
    .click();

  await page.waitForLoadState(
    'networkidle'
  );

  await page.waitForTimeout(2000);

  //
  // DROPDOWN
  //
  await page
    .locator('span')
    .filter({
      hasText:
        /^Add Geo Tagged Tree Images\(s\)$/,
    })
    .click();

  await page
    .getByLabel('Option List')
    .getByText(
      'Add Geo Tagged Tree Images(s)'
    )
    .click();

  //
  // OPEN MODAL
  //
  await page
    .getByRole('button', {
      name: 'Upload',
    })
    .click();

  await page.waitForTimeout(
    1000
  );

  //
  // FILE INPUT
  //
  await page
    .locator(
      'input[type="file"]'
    )
    .last()
    .setInputFiles(
      data.documentPath
    );

  //
  // CONFIRM UPLOAD
  //
  await page
    .getByRole('button', {
      name: 'Upload',
    })
    .nth(1)
    .click();

  await page.waitForLoadState(
    'networkidle'
  );

  await page.waitForTimeout(
    3000
  );

  //
  // SAVE
  //
  await page
    .getByRole('button', {
      name: 'Save & Proceed',
    })
    .click();

}

//
// POSITIVE TEST
//
test(
  'Tree Cutting Positive Flow',
  async ({ page }) => {
    await login(page);

    await fillForm(
      page,
      positiveData
    );

    await submitDocuments(
      page,
      positiveData
    );
  }
);

//
// NEGATIVE TESTS
//
Object.entries(negativeData).forEach(
  ([field, cases]: [string, any]) => {
    cases.forEach((tc: any, index: number) => {
      // tc is already the full data object for this case in your JSON
      test(
        `Negative Test - ${field} - ${index}`,
        async ({
          page,
        }) => {
          await login(page);

          console.log(
            'Running Test Case'
          );

          console.log(tc);

          await fillForm(
            page,
            tc
          );

          await submitDocuments(
            page,
            tc
          );
        }
      );
    });
  }
);