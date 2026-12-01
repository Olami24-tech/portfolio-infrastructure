# Portfolio Infrastructure

This AWS CDK project provisions Amplify Hosting for my Next.js
[cloud engineering portfolio](https://github.com/Olami24-tech/portfolio).

The stack creates the `PortfolioApp` Amplify app and connects it to the
`main` branch of `Olami24-tech/portfolio`. Automatic builds are enabled for
`main`, so pushing an application change triggers Amplify to build and publish
the site. Changes to the infrastructure itself are applied with CDK.

## Prerequisites

- Node.js and npm.
- AWS CLI credentials for the target account, with permissions to deploy the
  CDK stack. This project was deployed in London (`eu-west-2`).
- A CDK bootstrap stack in the target account and region.
- The AWS Amplify GitHub App for `eu-west-2` authorised for the `portfolio` repo.
- A Secrets Manager secret named `github-token` in the deployment account and
  region. The CDK stack references the secret by name. Keep the token value
  out of source control.

## Deploy

Run these commands from the infrastructure folder:

```bash
npm ci
aws sts get-caller-identity
npx tsc --noEmit
npx cdk synth
npx cdk diff
npx cdk deploy
```

Check the account returned by `aws sts get-caller-identity` and confirm that
CDK is targeting `eu-west-2` before deploying. If this is the first CDK
deployment to that account and region, bootstrap it first:

```bash
npx cdk bootstrap aws://ACCOUNT_ID/eu-west-2
```

## Verify the deployment

In the AWS Amplify console, open **PortfolioApp → main → Deployments**.
Check that the deployment succeeded, then open the URL under **Domain**.

I tested continuous deployment by pushing a small text change to `main`.
Amplify built and published it automatically, and I confirmed the change on
the live site.

## Build settings and troubleshooting

Amplify runs `npm run build` from the root of the GitHub repository because
that is where `package.json` lives. The app uses the `WEB_COMPUTE` platform,
with `.next` as the artifact directory and `['**/*']` as the artifact file list.

During the initial deployment, Next.js built successfully, but Amplify
failed when it tried to publish `portfolio/out`. Changing the artifact
directory to `.next` and configuring the app for `WEB_COMPUTE` resolved the
failure. A successful build and a successful deployment are separate checks.

## Remove the stack

```bash
npx cdk destroy
```

Review the stack name before confirming. Destroying it removes the Amplify
app, takes the site offline, and removes its deployment history. The GitHub
repository, local source code, and separately created `github-token` secret
remain. If you recreate the stack, update the live link in the frontend
README with the new Amplify domain.