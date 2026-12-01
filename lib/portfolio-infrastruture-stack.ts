import * as cdk from 'aws-cdk-lib';
import * as amplify from '@aws-cdk/aws-amplify-alpha';
import * as codebuild from 'aws-cdk-lib/aws-codebuild';
import { Construct } from 'constructs';

export class PortfolioInfrastrutureStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Amplify Application
    const amplifyApp = new amplify.App(this, 'PortfolioApplication', {
      appName: 'PortfolioApp',
      platform: amplify.Platform.WEB_COMPUTE,
      // Connect to my gitHub repo
      sourceCodeProvider: new amplify.GitHubSourceCodeProvider({
        owner: 'olami24-tech',
        repository: 'portfolio',
        oauthToken: cdk.SecretValue.secretsManager('github-token'),
      }),

      // Build Specifications
      buildSpec: codebuild.BuildSpec.fromObjectToYaml({
        version: '1.0',
        frontend:{
          phases:{
            preBuild:{
              commands: [
                'echo "starting this build"',
                'npm install',
              ],
            },
            build:{
              commands: [
                'echo "building our nextjs app..."',
                'npm run build',
                'echo "build is completed"',
              ],
            },
          },
            artifacts: {
              baseDirectory: '.next',
              files: ['**/*'],
            },
          cache:{
            paths: [
              'node_modules/**/*',
              '.next/cache/**/*'
            ]
         }
       }
     })

   })
   amplifyApp.addBranch('main', {
  autoBuild: true,
});
  }
}
